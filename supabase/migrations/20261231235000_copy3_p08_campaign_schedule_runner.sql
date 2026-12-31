-- Copy 03/09 P08: idempotent transition runner for approved campaigns.
-- This function is scheduler-ready but does not install or assume a production cron.
BEGIN;

CREATE OR REPLACE FUNCTION public.rubi_process_due_campaigns(
  p_now timestamptz DEFAULT now()
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $rubi$
DECLARE
  v_campaign public.campaigns%rowtype;
  v_started integer := 0;
  v_ended integer := 0;
  v_system_actor uuid;
BEGIN
  IF p_now IS NULL THEN
    RAISE EXCEPTION 'A processing timestamp is required';
  END IF;

  SELECT pm.user_id INTO v_system_actor
    FROM public.rubi_primary_master pm
   WHERE pm.singleton = 1;
  IF v_system_actor IS NULL THEN
    RAISE EXCEPTION 'RUBI primary system actor is not configured';
  END IF;

  -- Serialize workers so concurrent scheduler invocations cannot double-transition
  -- the same campaign or produce duplicate transition audit events.
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('rubi:copy3:p08:campaign-schedule-runner', 0)
  );

  FOR v_campaign IN
    SELECT c.*
      FROM public.campaigns c
     WHERE c.status IN ('scheduled', 'active')
       AND c.ends_at <= p_now
     ORDER BY c.ends_at, c.id
     FOR UPDATE
  LOOP
    UPDATE public.campaigns
       SET status = 'ended', updated_at = p_now
     WHERE id = v_campaign.id
       AND status IN ('scheduled', 'active');

    IF FOUND THEN
      INSERT INTO public.admin_audit_log (
        actor_user_id, actor_email, action_type, entity_type, entity_id,
        previous_value, new_value
      ) VALUES (
        v_system_actor, 'system:scheduler', 'RUBI_CAMPAIGN_AUTO_ENDED', 'campaign', v_campaign.id::text,
        jsonb_build_object('status', v_campaign.status),
        jsonb_build_object('status', 'ended', 'processed_at', p_now,
                           'approval_status', v_campaign.approval_status)
      );
      v_ended := v_ended + 1;
    END IF;
  END LOOP;

  FOR v_campaign IN
    SELECT c.*
      FROM public.campaigns c
     WHERE c.status = 'scheduled'
       AND c.starts_at <= p_now
       AND c.ends_at > p_now
       AND c.approval_status = 'approved'
       AND c.approved_at IS NOT NULL
       AND c.approved_by IS NOT NULL
     ORDER BY c.starts_at, c.id
     FOR UPDATE
  LOOP
    UPDATE public.campaigns
       SET status = 'active', updated_at = p_now
     WHERE id = v_campaign.id
       AND status = 'scheduled'
       AND approval_status = 'approved'
       AND approved_at IS NOT NULL
       AND approved_by IS NOT NULL
       AND starts_at <= p_now
       AND ends_at > p_now;

    IF FOUND THEN
      INSERT INTO public.admin_audit_log (
        actor_user_id, actor_email, action_type, entity_type, entity_id,
        previous_value, new_value
      ) VALUES (
        v_system_actor, 'system:scheduler', 'RUBI_CAMPAIGN_AUTO_ACTIVATED', 'campaign', v_campaign.id::text,
        jsonb_build_object('status', 'scheduled',
                           'approval_status', v_campaign.approval_status),
        jsonb_build_object('status', 'active', 'processed_at', p_now,
                           'approved_by', v_campaign.approved_by,
                           'approved_at', v_campaign.approved_at)
      );
      v_started := v_started + 1;
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'started', v_started,
    'ended', v_ended,
    'processed_at', p_now
  );
END;
$rubi$;

REVOKE ALL ON FUNCTION public.rubi_process_due_campaigns(timestamptz)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rubi_process_due_campaigns(timestamptz)
  TO service_role;

COMMIT;
