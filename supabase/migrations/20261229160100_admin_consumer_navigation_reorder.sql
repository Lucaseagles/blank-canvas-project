-- Atomic reorder for the existing consumer navigation source.
-- All rows are locked and checked against the caller's snapshot before any write.
create or replace function public.rubi_reorder_consumer_navigation_audited(
  p_ordered_item_keys text[],
  p_expected_updated_at timestamptz[],
  p_actor uuid
) returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_item record;
  v_after public.consumer_navigation_items%rowtype;
  v_locked_count integer := 0;
  v_saved_count integer := 0;
  v_new_order integer;
begin
  if p_actor is null or not exists (
    select 1 from public.user_roles ur
    where ur.user_id = p_actor and ur.role = 'owner'
  ) then
    raise exception 'Owner authorization required';
  end if;

  if p_ordered_item_keys is null
    or p_expected_updated_at is null
    or cardinality(p_ordered_item_keys) < 1
    or cardinality(p_ordered_item_keys) > 100
    or cardinality(p_ordered_item_keys) <> cardinality(p_expected_updated_at)
    or exists (select 1 from unnest(p_expected_updated_at) t(value) where value is null)
    or (select count(distinct item_key) from unnest(p_ordered_item_keys) t(item_key)) <> cardinality(p_ordered_item_keys)
    or (select count(*) from public.consumer_navigation_items) <> cardinality(p_ordered_item_keys) then
    raise exception 'Invalid or incomplete consumer navigation order';
  end if;

  -- Lock the complete set first and reject stale snapshots before changing any row.
  for v_item in
    select nav.item_key, nav.updated_at, expected.expected_updated_at
    from unnest(p_ordered_item_keys, p_expected_updated_at)
      with ordinality as expected(item_key, expected_updated_at, ordinality)
    join public.consumer_navigation_items nav on nav.item_key = expected.item_key
    order by nav.item_key
    for update of nav
  loop
    if v_item.updated_at is distinct from v_item.expected_updated_at then
      raise exception 'Consumer navigation changed; reload before reordering';
    end if;
    v_locked_count := v_locked_count + 1;
  end loop;

  if v_locked_count <> cardinality(p_ordered_item_keys) then
    raise exception 'Consumer navigation order must contain every canonical item exactly once';
  end if;

  for v_item in
    select nav.id, nav.item_key, nav.display_order, expected.ordinality
    from unnest(p_ordered_item_keys, p_expected_updated_at)
      with ordinality as expected(item_key, expected_updated_at, ordinality)
    join public.consumer_navigation_items nav on nav.item_key = expected.item_key
    order by expected.ordinality
  loop
    v_new_order := (v_item.ordinality - 1)::integer;
    if v_item.display_order <> v_new_order then
      update public.consumer_navigation_items
      set display_order = v_new_order,
          updated_at = now()
      where item_key = v_item.item_key
      returning * into v_after;

      insert into public.admin_audit_log(
        actor_user_id, actor_email, action_type, entity_type, entity_id,
        previous_value, new_value
      ) values (
        p_actor, null, 'RUBI_CONSUMER_NAVIGATION_REORDERED',
        'consumer_navigation', v_after.id,
        jsonb_build_object('item_key', v_item.item_key, 'display_order', v_item.display_order),
        jsonb_build_object('item_key', v_after.item_key, 'display_order', v_after.display_order)
      );
      v_saved_count := v_saved_count + 1;
    end if;
  end loop;

  return jsonb_build_object('saved_count', v_saved_count);
end;
$$;

revoke all on function public.rubi_reorder_consumer_navigation_audited(text[], timestamptz[], uuid)
  from public, anon, authenticated;
grant execute on function public.rubi_reorder_consumer_navigation_audited(text[], timestamptz[], uuid)
  to service_role;

comment on function public.rubi_reorder_consumer_navigation_audited(text[], timestamptz[], uuid) is
  'Atomically reorders all canonical consumer navigation items after optimistic concurrency checks, auditing every changed item.';
