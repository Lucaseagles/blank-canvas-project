-- Execute after the three proposed migrations have been replayed.
-- Exercise Owner-only writes as service_role and public reads as anon.

set role service_role;
select (public.rubi_manage_search_synonym_audited(
  'create', null, 'tenis', 'sapatilha', true,
  '11111111-1111-4111-8111-111111111111'::uuid, null
)->>'id') as synonym_id \gset
reset role;

set role anon;
do $active_public_read$
declare
  v_count integer;
begin
  select count(*) into v_count from public.search_synonyms;
  if v_count <> 1 then raise exception 'Active synonym is not publicly readable'; end if;
  select count(*) into v_count from public.search_products_fuzzy('sapatilha');
  if v_count <> 1 then raise exception 'Marketplace search did not expand the active synonym'; end if;
  begin
    insert into public.search_synonyms(term, synonym, is_active) values ('tenis','calcado',true);
    raise exception 'Anonymous synonym write unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
end
$active_public_read$;
reset role;

set role service_role;
select updated_at::text as synonym_updated_at
from public.search_synonyms where id = :'synonym_id'::uuid \gset
select public.rubi_manage_search_synonym_audited(
  'update', :'synonym_id'::uuid, 'tenis', 'sapatilha', false,
  '11111111-1111-4111-8111-111111111111'::uuid, :'synonym_updated_at'::timestamptz
);
do $reverse_pair$
begin
  begin
    perform public.rubi_manage_search_synonym_audited(
      'create', null, 'sapatilha', 'tenis', true,
      '11111111-1111-4111-8111-111111111111'::uuid, null
    );
    raise exception 'Reverse duplicate synonym pair unexpectedly succeeded';
  exception when unique_violation then null;
  end;
end
$reverse_pair$;
select updated_at::text as synonym_updated_at
from public.search_synonyms where id = :'synonym_id'::uuid \gset
select public.rubi_manage_search_synonym_audited(
  'delete', :'synonym_id'::uuid, null, null, null,
  '11111111-1111-4111-8111-111111111111'::uuid, :'synonym_updated_at'::timestamptz
);

do $navigation_reorder$
declare
  v_keys text[];
  v_timestamps timestamptz[];
  v_result jsonb;
  v_before integer;
  v_after integer;
  v_audit_count integer;
begin
  select array_agg(item_key order by display_order desc),
         array_agg(updated_at order by display_order desc)
    into v_keys, v_timestamps
  from public.consumer_navigation_items;

  v_result := public.rubi_reorder_consumer_navigation_audited(
    v_keys, v_timestamps, '11111111-1111-4111-8111-111111111111'::uuid
  );
  if (v_result->>'saved_count')::integer <> 14 then
    raise exception 'Atomic navigation reorder did not update all 14 canonical items';
  end if;

  select count(*) into v_audit_count from public.admin_audit_log
  where action_type = 'RUBI_CONSUMER_NAVIGATION_REORDERED';
  if v_audit_count <> 14 then raise exception 'Navigation reorder audit rows missing'; end if;

  select sum(display_order) into v_before from public.consumer_navigation_items;
  select array_agg(item_key order by display_order),
         array_agg(updated_at order by display_order)
    into v_keys, v_timestamps
  from public.consumer_navigation_items;

  begin
    perform public.rubi_reorder_consumer_navigation_audited(
      v_keys,
      array_fill(now() - interval '1 day', array[cardinality(v_keys)]),
      '11111111-1111-4111-8111-111111111111'::uuid
    );
    raise exception 'Expected stale navigation snapshot rejection';
  exception when others then
    if sqlerrm = 'Expected stale navigation snapshot rejection' then raise; end if;
  end;

  select sum(display_order) into v_after from public.consumer_navigation_items;
  if v_after <> v_before then raise exception 'Stale reorder request partially changed navigation'; end if;
end
$navigation_reorder$;
reset role;

set role anon;
do $inactive_public_read$
declare
  v_count integer;
begin
  select count(*) into v_count from public.consumer_navigation_items;
  if v_count <> 14 then raise exception 'Anonymous consumer navigation read failed'; end if;
  select count(*) into v_count from public.search_synonyms;
  if v_count <> 0 then raise exception 'Inactive/deleted synonym leaked to anonymous search'; end if;
  select count(*) into v_count from public.search_products_fuzzy('sapatilha');
  if v_count <> 0 then raise exception 'Inactive/deleted synonym still changes Marketplace search'; end if;
  begin
    update public.consumer_navigation_items set label = 'Tampered' where item_key = 'feed';
    raise exception 'Anonymous navigation write unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
end
$inactive_public_read$;
reset role;

do $audit$
declare
  v_synonym_events integer;
  v_reorder_events integer;
begin
  select count(*) into v_synonym_events from public.admin_audit_log
  where entity_type = 'search_synonyms'
    and action_type in ('RUBI_SEARCH_SYNONYM_CREATED','RUBI_SEARCH_SYNONYM_UPDATED','RUBI_SEARCH_SYNONYM_DELETED');
  if v_synonym_events <> 3 then raise exception 'Search synonym lifecycle audit is incomplete'; end if;
  select count(*) into v_reorder_events from public.admin_audit_log
  where entity_type = 'consumer_navigation'
    and action_type = 'RUBI_CONSUMER_NAVIGATION_REORDERED';
  if v_reorder_events <> 14 then raise exception 'Consumer navigation reorder audit is incomplete'; end if;
end
$audit$;
