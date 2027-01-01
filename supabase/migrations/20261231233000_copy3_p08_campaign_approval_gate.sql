-- Copy 03/09 P08: require explicit Owner approval before activating a newly
-- created or edited campaign. Reuse the canonical campaigns table and audited RPC.
ALTER TABLE public.campaigns
  ADD COLUMN IF NOT EXISTS approval_status text NOT NULL DEFAULT 'legacy',
  ADD COLUMN IF NOT EXISTS approved_at timestamptz,
  ADD COLUMN IF NOT EXISTS approved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conrelid = 'public.campaigns'::regclass
       AND conname = 'campaigns_approval_status_check'
  ) THEN
    ALTER TABLE public.campaigns
      ADD CONSTRAINT campaigns_approval_status_check
      CHECK (approval_status IN ('legacy', 'pending', 'approved', 'rejected'));
  END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS campaigns_approval_status_updated_idx
  ON public.campaigns(approval_status, updated_at DESC);

CREATE OR REPLACE FUNCTION public.rubi_mutate_legacy_campaign_audited(
 p_action text, p_campaign_id uuid, p_payload jsonb, p_channels text[],
 p_product_ids uuid[], p_social_channel_id uuid, p_actor uuid
) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path=''
AS $func$
DECLARE
 old_campaign public.campaigns%rowtype;
 new_id uuid;
 new_status text;
 new_name text;
 new_description text;
 new_starts timestamptz;
 new_ends timestamptz;
 product_count integer;
 channel_count integer;
 action_name text;
BEGIN
 SELECT c.* INTO old_campaign FROM public.campaigns c WHERE false;
 IF p_actor IS NULL OR NOT EXISTS (
   SELECT 1 FROM public.user_roles r WHERE r.user_id=p_actor AND r.role='owner'
 ) THEN RAISE EXCEPTION 'Owner authorization required'; END IF;
 IF p_action NOT IN ('save','status','terminate','duplicate','approve') THEN
   RAISE EXCEPTION 'Invalid campaign action';
 END IF;

 IF p_action='save' THEN
   IF jsonb_typeof(p_payload) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Invalid payload'; END IF;
   new_name:=btrim(coalesce(p_payload->>'name',''));
   new_description:=nullif(btrim(coalesce(p_payload->>'description','')),'');
   new_status:=p_payload->>'status';
   new_starts:=(p_payload->>'starts_at')::timestamptz;
   new_ends:=(p_payload->>'ends_at')::timestamptz;
   IF length(new_name) NOT BETWEEN 3 AND 200 OR length(coalesce(new_description,''))>5000
      OR new_starts IS NULL OR new_ends IS NULL OR new_ends<=new_starts
      OR coalesce(new_status,'') NOT IN ('scheduled','active','paused','ended')
   THEN RAISE EXCEPTION 'Invalid campaign data'; END IF;
   IF new_status='active' THEN RAISE EXCEPTION 'Campaign must be approved before activation'; END IF;
   IF p_channels IS NULL OR cardinality(p_channels)>5 OR array_position(p_channels,NULL) IS NOT NULL
      OR EXISTS(SELECT 1 FROM unnest(p_channels) ch WHERE ch NOT IN
        ('FEED_BANNER','PUSH','TELEGRAM','REFERRAL_BOOST','SOCIAL_FOLLOW'))
      OR (SELECT count(DISTINCT ch) FROM unnest(p_channels) ch)<>cardinality(p_channels)
   THEN RAISE EXCEPTION 'Invalid or duplicate channels'; END IF;
   IF p_product_ids IS NULL OR cardinality(p_product_ids)>500 OR array_position(p_product_ids,NULL) IS NOT NULL
      OR (SELECT count(DISTINCT x) FROM unnest(p_product_ids) x)<>cardinality(p_product_ids)
   THEN RAISE EXCEPTION 'Invalid or duplicate products'; END IF;
   SELECT count(*) INTO product_count FROM public.products p WHERE p.id=ANY(p_product_ids);
   IF product_count<>cardinality(p_product_ids) THEN RAISE EXCEPTION 'Unknown product'; END IF;

   IF p_campaign_id IS NULL THEN
     INSERT INTO public.campaigns(name,description,starts_at,ends_at,status,approval_status,approved_at,approved_by)
     VALUES(new_name,new_description,new_starts,new_ends,'scheduled','pending',NULL,NULL)
     RETURNING id INTO new_id;
     action_name:='RUBI_CAMPAIGN_CREATED_PENDING_APPROVAL';
   ELSE
     SELECT c.* INTO old_campaign FROM public.campaigns c WHERE c.id=p_campaign_id FOR UPDATE;
     IF NOT FOUND THEN RAISE EXCEPTION 'Campaign not found'; END IF;
     IF old_campaign.status='ended' THEN RAISE EXCEPTION 'Ended campaign cannot be edited; duplicate it instead'; END IF;
     new_id:=p_campaign_id;
     UPDATE public.campaigns c
        SET name=new_name, description=new_description, starts_at=new_starts, ends_at=new_ends,
            status=CASE WHEN old_campaign.status='active' THEN 'paused' ELSE 'scheduled' END,
            approval_status='pending', approved_at=NULL, approved_by=NULL, updated_at=now()
      WHERE c.id=new_id;
     action_name:='RUBI_CAMPAIGN_UPDATED_PENDING_APPROVAL';
   END IF;

   DELETE FROM public.campaign_channels c WHERE c.campaign_id=new_id;
   INSERT INTO public.campaign_channels(campaign_id,channel,is_enabled,config)
   SELECT new_id,c.ch,true,
          CASE WHEN c.ch='SOCIAL_FOLLOW' THEN jsonb_build_object('social_channel_id',p_social_channel_id)
               ELSE '{}'::jsonb END
     FROM unnest(p_channels) AS c(ch);
   DELETE FROM public.campaign_products p WHERE p.campaign_id=new_id;
   INSERT INTO public.campaign_products(campaign_id,product_id)
   SELECT new_id,p.id FROM unnest(p_product_ids) AS p(id);
   INSERT INTO public.admin_audit_log(
     actor_user_id,actor_email,action_type,entity_type,entity_id,previous_value,new_value
   ) VALUES(
     p_actor,NULL,action_name,'campaign',new_id,
     CASE WHEN old_campaign.id IS NULL THEN '{}'::jsonb
          ELSE jsonb_build_object('status',old_campaign.status,'approval_status',old_campaign.approval_status) END,
     jsonb_build_object('status','scheduled','approval_status','pending',
                        'starts_at',new_starts,'ends_at',new_ends,
                        'channels',cardinality(p_channels),'products',product_count)
   );
   RETURN jsonb_build_object('id',new_id,'status','scheduled','approval_status','pending');
 END IF;

 IF p_campaign_id IS NULL THEN RAISE EXCEPTION 'Campaign ID required'; END IF;
 SELECT c.* INTO old_campaign FROM public.campaigns c WHERE c.id=p_campaign_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Campaign not found'; END IF;
 new_id:=p_campaign_id;

 IF p_action='approve' THEN
   IF old_campaign.status='ended' OR old_campaign.ends_at<=now() THEN
     RAISE EXCEPTION 'Expired or ended campaign cannot be approved';
   END IF;
   SELECT count(*) INTO channel_count FROM public.campaign_channels c
    WHERE c.campaign_id=new_id AND c.is_enabled=true;
   SELECT count(*) INTO product_count FROM public.campaign_products p WHERE p.campaign_id=new_id;
   IF channel_count=0 OR product_count=0 THEN
     RAISE EXCEPTION 'Campaign approval requires at least one enabled channel and one product';
   END IF;
   IF old_campaign.approval_status='approved' THEN
     RETURN jsonb_build_object('id',new_id,'status',old_campaign.status,'approval_status','approved');
   END IF;
   UPDATE public.campaigns c
      SET approval_status='approved', approved_at=now(), approved_by=p_actor, updated_at=now()
    WHERE c.id=new_id;
   action_name:='RUBI_CAMPAIGN_APPROVED';
   new_status:=old_campaign.status;
 ELSIF p_action='duplicate' THEN
   INSERT INTO public.campaigns(
     name,description,starts_at,ends_at,status,audience_segment,min_interest_score,
     priority,frequency_cap_per_day,conditions,approval_status,approved_at,approved_by
   ) VALUES(
     left(old_campaign.name||' (Copy)',200),old_campaign.description,
     old_campaign.starts_at,old_campaign.ends_at,'scheduled',
     old_campaign.audience_segment,old_campaign.min_interest_score,
     old_campaign.priority,old_campaign.frequency_cap_per_day,old_campaign.conditions,
     'pending',NULL,NULL
   ) RETURNING id INTO new_id;
   INSERT INTO public.campaign_channels(campaign_id,channel,is_enabled,config)
   SELECT new_id,c.channel,c.is_enabled,c.config FROM public.campaign_channels c WHERE c.campaign_id=p_campaign_id;
   INSERT INTO public.campaign_products(campaign_id,product_id)
   SELECT new_id,p.product_id FROM public.campaign_products p WHERE p.campaign_id=p_campaign_id;
   new_status:='scheduled';
   action_name:='RUBI_CAMPAIGN_DUPLICATED_PENDING_APPROVAL';
 ELSIF p_action='terminate' THEN
   IF old_campaign.status='ended' THEN
     RETURN jsonb_build_object('id',new_id,'status','ended','approval_status',old_campaign.approval_status);
   END IF;
   UPDATE public.campaigns c SET status='ended',
     ends_at=CASE WHEN c.starts_at<now() THEN now() ELSE c.ends_at END,updated_at=now()
    WHERE c.id=new_id;
   new_status:='ended';
   action_name:='RUBI_CAMPAIGN_TERMINATED';
 ELSE
   new_status:=p_payload->>'status';
   IF coalesce(new_status,'') NOT IN ('scheduled','active','paused','ended') THEN
     RAISE EXCEPTION 'Invalid campaign status';
   END IF;
   IF new_status='active' THEN
     IF old_campaign.approval_status<>'approved' OR old_campaign.approved_at IS NULL OR old_campaign.approved_by IS NULL THEN
       RAISE EXCEPTION 'Campaign must be approved before activation';
     END IF;
     IF old_campaign.starts_at>now() THEN RAISE EXCEPTION 'Campaign cannot be activated before its scheduled start'; END IF;
     IF old_campaign.ends_at<=now() THEN RAISE EXCEPTION 'Cannot activate expired campaign'; END IF;
     SELECT count(*) INTO channel_count FROM public.campaign_channels c
      WHERE c.campaign_id=new_id AND c.is_enabled=true;
     SELECT count(*) INTO product_count FROM public.campaign_products p WHERE p.campaign_id=new_id;
     IF channel_count=0 OR product_count=0 THEN
       RAISE EXCEPTION 'Active campaign requires a channel and product';
     END IF;
   END IF;
   UPDATE public.campaigns c SET status=new_status,updated_at=now() WHERE c.id=new_id;
   action_name:='RUBI_CAMPAIGN_STATUS_CHANGED';
 END IF;

 INSERT INTO public.admin_audit_log(
   actor_user_id,actor_email,action_type,entity_type,entity_id,previous_value,new_value
 ) VALUES(
   p_actor,NULL,action_name,'campaign',new_id,
   jsonb_build_object('status',old_campaign.status,'approval_status',old_campaign.approval_status),
   jsonb_build_object('status',new_status,'approval_status',
     CASE WHEN p_action='approve' THEN 'approved' WHEN p_action='duplicate' THEN 'pending' ELSE old_campaign.approval_status END,
     'approved_at',CASE WHEN p_action='approve' THEN now() ELSE old_campaign.approved_at END,
     'source_campaign',CASE WHEN p_action='duplicate' THEN p_campaign_id ELSE NULL END)
 );
 RETURN jsonb_build_object('id',new_id,'status',new_status,
   'approval_status',CASE WHEN p_action='approve' THEN 'approved'
                          WHEN p_action='duplicate' THEN 'pending'
                          ELSE old_campaign.approval_status END);
END;
$func$;

REVOKE ALL ON FUNCTION public.rubi_mutate_legacy_campaign_audited(text,uuid,jsonb,text[],uuid[],uuid,uuid)
  FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.rubi_mutate_legacy_campaign_audited(text,uuid,jsonb,text[],uuid[],uuid,uuid)
  TO service_role;
