-- Sprint 401: audited write path for explicitly typed video product references.
begin;

-- Production has a legacy sanitizer name; local migration history uses the canonical value name.
-- Keep the write path portable across both already-existing schemas without weakening access.
do $compat$
begin
  if to_regprocedure('public.sanitize_admin_audit_value(jsonb)') is null then
    if to_regprocedure('public.sanitize_admin_audit_json(jsonb)') is null then
      raise exception 'No compatible admin audit sanitizer exists';
    end if;
    execute $ddl$
      create function public.sanitize_admin_audit_value(input jsonb)
      returns jsonb
      language sql
      immutable
      set search_path=''
      as $body$
        select public.sanitize_admin_audit_json(input)
      $body$
    $ddl$;
  end if;
end;
$compat$;

revoke all on function public.sanitize_admin_audit_value(jsonb) from public,anon,authenticated;
grant execute on function public.sanitize_admin_audit_value(jsonb) to service_role;

create or replace function public.rubi_manage_video_multicatalog_audited(
  p_action text,
  p_id uuid,
  p_payload jsonb,
  p_product_refs jsonb,
  p_actor uuid
) returns jsonb
language plpgsql
security invoker
set search_path=''
as $function$
declare
  v_marketplace_ids jsonb := '[]'::jsonb;
  v_hub_ids uuid[] := array[]::uuid[];
  v_ref jsonb;
  v_kind text;
  v_product_id uuid;
  v_hub_product_id uuid;
  v_result jsonb;
  v_video_id uuid;
  v_previous_refs jsonb := '[]'::jsonb;
begin
  if p_actor is null or not exists (
    select 1 from public.user_roles r where r.user_id=p_actor and r.role='owner'
  ) then raise exception 'Owner authorization required'; end if;

  if p_action is null or p_action not in ('save','status','delete') then
    raise exception 'Invalid video action';
  end if;
  if p_product_refs is not null and p_action <> 'save' then
    raise exception 'Product references can only be changed when saving a video';
  end if;
  if p_action = 'save' and p_product_refs is not null and p_id is not null then
    perform 1 from public.videos where id=p_id for update;
    if not found then raise exception 'Video not found'; end if;
  end if;

  if p_product_refs is not null then
    if jsonb_typeof(p_product_refs) is distinct from 'array'
      or jsonb_array_length(p_product_refs) > 100 then
      raise exception 'Invalid video product reference list';
    end if;

    for v_ref in select value from jsonb_array_elements(p_product_refs)
    loop
      if jsonb_typeof(v_ref) is distinct from 'object' or (select count(*) from jsonb_object_keys(v_ref)) <> 2 then
        raise exception 'Invalid video product reference';
      end if;
      v_kind := v_ref->>'source_kind';

      if v_kind = 'marketplace_product'
        and v_ref ? 'source_kind' and v_ref ? 'product_id'
        and not (v_ref ? 'hub_product_id')
        and nullif(v_ref->>'product_id','') is not null then
        v_product_id := (v_ref->>'product_id')::uuid;
        if exists (select 1 from jsonb_array_elements(v_marketplace_ids) x where x.value = to_jsonb(v_product_id::text)) then
          raise exception 'Duplicate marketplace product association';
        end if;
        if not exists (select 1 from public.products p where p.id=v_product_id and p.status in ('active','published')) then
          raise exception 'One or more marketplace products do not exist or are inactive';
        end if;
        v_marketplace_ids := v_marketplace_ids || jsonb_build_array(v_product_id::text);
      elsif v_kind = 'hub_product'
        and v_ref ? 'source_kind' and v_ref ? 'hub_product_id'
        and not (v_ref ? 'product_id')
        and nullif(v_ref->>'hub_product_id','') is not null then
        v_hub_product_id := (v_ref->>'hub_product_id')::uuid;
        if v_hub_product_id = any(v_hub_ids) then
          raise exception 'Duplicate RUBI Store product association';
        end if;
        if not exists (
          select 1 from public.hub_products p
          join public.hub_suppliers s on s.id=p.supplier_id
          where p.id=v_hub_product_id and p.active=true and p.checkout_verified=true
            and p.checkout_url is not null and p.retail_price>0 and s.active=true
        ) then
          raise exception 'RUBI Store product does not exist or is inactive';
        end if;
        v_hub_ids := array_append(v_hub_ids,v_hub_product_id);
      else
        raise exception 'Video product reference must identify exactly one catalog';
      end if;
    end loop;
  end if;

  if p_action = 'save' and p_id is not null and p_product_refs is not null then
    select coalesce(jsonb_agg(jsonb_build_object(
      'source_kind',source_kind,
      'product_id',product_id,
      'hub_product_id',hub_product_id,
      'position',position
    ) order by position,id),'[]'::jsonb)
    into v_previous_refs
    from public.video_products where video_id=p_id;
  end if;

  v_result := public.rubi_manage_video_audited(
    p_action,p_id,p_payload,
    null,
    p_actor
  );

  if p_action = 'save' and p_product_refs is not null then
    v_video_id := (v_result->>'id')::uuid;
    delete from public.video_products where video_id=v_video_id;
    insert into public.video_products(video_id,source_kind,product_id,hub_product_id,position)
    select v_video_id,'marketplace_product',(item->>'product_id')::uuid,null,(ordinality-1)::integer
      from jsonb_array_elements(p_product_refs) with ordinality as refs(item,ordinality)
      where item->>'source_kind'='marketplace_product'
    union all
    select v_video_id,'hub_product',null,(item->>'hub_product_id')::uuid,(ordinality-1)::integer
      from jsonb_array_elements(p_product_refs) with ordinality as refs(item,ordinality)
      where item->>'source_kind'='hub_product';

    insert into public.admin_audit_log(actor_user_id,actor_email,action_type,entity_type,entity_id,previous_value,new_value)
    values(p_actor,null,'RUBI_VIDEO_CATALOG_ASSOCIATIONS_SET','video',v_video_id,
      public.sanitize_admin_audit_value(jsonb_build_object('product_refs',v_previous_refs)),
      public.sanitize_admin_audit_value(jsonb_build_object('product_refs',p_product_refs)));
  end if;

  return v_result;
end;
$function$;

revoke all on function public.rubi_manage_video_multicatalog_audited(text,uuid,jsonb,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.rubi_manage_video_multicatalog_audited(text,uuid,jsonb,jsonb,uuid) to service_role;

commit;
