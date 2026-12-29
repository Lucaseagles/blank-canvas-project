-- Execute after the three proposed migrations have been replayed.
do $verify$
declare
  v_actor uuid := '11111111-1111-4111-8111-111111111111';
  v_synonym_id uuid;
  v_synonym_updated timestamptz;
  v_result jsonb;
  v_matches integer;
  v_keys text[];
  v_timestamps timestamptz[];
  v_before integer;
  v_after integer;
begin
  set local role service_role;
  v_result := public.rubi_manage_search_synonym_audited(
    'create', null, 'tenis', 'sapatilha', true, v_actor, null
  );
  v_synonym_id := (v_result->>'id')::uuid;
  if v_synonym_id is null then raise exception 'Synonym create RPC did not return an ID'; end if;

  select count(*) into v_matches from public.search_products_fuzzy('sapatilha');
  if v_matches <> 1 then raise exception 'Existing Marketplace search did not expand the active synonym'; end if;

  select updated_at into v_synonym_updated from public.search_synonyms where id = v_synonym_id;
  perform public.rubi_manage_search_synonym_audited(
    'update', v_synonym_id, 'tenis', 'sapatilha', false, v_actor, v_synonym_updated
  );
  select count(*) into v_matches from public.search_products_fuzzy('sapatilha');
  if v_matches <> 0 then raise exception 'Inactive synonym still changes public search'; end if;

  select array_agg(item_key order by display_order desc),
         array_agg(updated_at order by display_order desc)
    into v_keys, v_timestamps
  from public.consumer_navigation_items;
  v_result := public.rubi_reorder_consumer_navigation_audited(v_keys, v_timestamps, v_actor);
  if (v_result->>'saved_count')::integer <> 14 then
    raise exception 'Atomic navigation reorder did not audit all changed rows';
  end if;

  select count(*) into v_before from public.admin_audit_log
  where action_type = 'RUBI_CONSUMER_NAVIGATION_REORDERED';
  if v_before <> 14 then raise exception 'Navigation reorder audit rows missing'; end if;

  select array_agg(item_key order by display_order),
         array_agg(updated_at order by display_order)
    into v_keys, v_timestamps
  from public.consumer_navigation_items;
  select count(*) into v_before from public.consumer_navigation_items;
  begin
    perform public.rubi_reorder_consumer_navigation_audited(
      v_keys, array_fill(now() - interval '1 day', array[cardinality(v_keys)]), v_actor
    );
    raise exception 'Expected stale navigation snapshot rejection';
  exception when others then
    if sqlerrm = 'Expected stale navigation snapshot rejection' then raise; end if;
  end;
  select count(*) into v_after from public.consumer_navigation_items;
  if v_after <> v_before then raise exception 'Stale navigation request changed the item set'; end if;

  perform public.rubi_manage_search_synonym_audited(
    'delete', v_synonym_id, null, null, null, v_actor, v_synonym_updated
  );
  if exists(select 1 from public.admin_audit_log where action_type not like 'RUBI_%') then
    raise exception 'Unexpected non-RUBI audit rows in fixture';
  end if;
  reset role;
end
$verify$;

-- Browser roles can read only active configuration; they cannot mutate either table.
do $public_read$
declare
  v_count integer;
begin
  set local role anon;
  select count(*) into v_count from public.consumer_navigation_items;
  if v_count <> 14 then raise exception 'Anonymous consumer navigation read failed'; end if;
  select count(*) into v_count from public.search_synonyms;
  if v_count <> 0 then raise exception 'Inactive synonym leaked to anonymous search'; end if;
  reset role;
end
$public_read$;
