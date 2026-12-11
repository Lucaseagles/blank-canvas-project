\set ON_ERROR_STOP on
-- Sprint 382 PR A: catalog/privilege contract checks against disposable PostgreSQL.
-- This script is read-only and intentionally creates no fixtures or production writes.
do $$
declare
  required_tables text[] := array[
    'rubi_carts','rubi_cart_items','rubi_orders','rubi_order_items','rubi_order_events'
  ];
  t text;
  missing text;
  event_trigger_count integer;
  source_fk_count integer;
  authenticated_write_count integer;
  owner_policy_count integer;
begin
  foreach t in array required_tables loop
    if to_regclass('public.'||t) is null then
      raise exception 'Commerce spine table missing: public.%',t;
    end if;
  end loop;

  if not exists (
    select 1 from pg_constraint
    where conrelid='public.rubi_cart_items'::regclass
      and conname='rubi_cart_items_exact_catalog_fk' and contype='c'
  ) then raise exception 'Cart item exact-one-catalog CHECK missing'; end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid='public.rubi_order_items'::regclass
      and conname='rubi_order_items_exact_catalog_fk' and contype='c'
  ) then raise exception 'Order item exact-one-catalog CHECK missing'; end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid='public.rubi_orders'::regclass
      and conname='rubi_orders_total_nonnegative' and contype='c'
  ) then raise exception 'Order total arithmetic CHECK missing'; end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid='public.rubi_orders'::regclass
      and conname='rubi_orders_user_idempotency' and contype='u'
  ) and not exists (
    select 1 from pg_indexes
    where schemaname='public' and indexname='rubi_orders_user_idempotency'
  ) then raise exception 'Order idempotency uniqueness missing'; end if;

  select count(*) into source_fk_count
  from pg_constraint
  where conrelid in ('public.rubi_cart_items'::regclass,'public.rubi_order_items'::regclass)
    and contype='f'
    and confrelid in ('public.hub_products'::regclass,'public.products'::regclass);
  if source_fk_count <> 4 then
    raise exception 'Expected four distinct catalog FKs (two tables x two catalogs), found %',source_fk_count;
  end if;

  select count(*) into event_trigger_count
  from pg_trigger
  where tgrelid='public.rubi_order_events'::regclass
    and not tgisinternal and tgname='rubi_order_events_append_only';
  if event_trigger_count <> 1 then raise exception 'Append-only event trigger missing'; end if;

  if not (
    select relrowsecurity from pg_class where oid='public.rubi_carts'::regclass
  ) then raise exception 'RLS is not enabled on carts'; end if;

  if not (
    select relrowsecurity from pg_class where oid='public.rubi_orders'::regclass
  ) then raise exception 'RLS is not enabled on orders'; end if;

  select count(*) into authenticated_write_count
  from information_schema.role_table_grants
  where grantee='authenticated'
    and table_schema='public'
    and table_name = any(required_tables)
    and privilege_type in ('INSERT','UPDATE','DELETE','TRUNCATE');
  if authenticated_write_count <> 0 then
    raise exception 'Authenticated browser role has % write grants on commerce spine',authenticated_write_count;
  end if;

  select count(*) into owner_policy_count
  from pg_policies
  where schemaname='public'
    and tablename = any(required_tables)
    and roles @> array['authenticated']::name[]
    and cmd='SELECT';
  if owner_policy_count <> 5 then
    raise exception 'Expected five authenticated read policies, found %',owner_policy_count;
  end if;

  if has_table_privilege('authenticated','public.rubi_order_events','UPDATE')
     or has_table_privilege('authenticated','public.rubi_order_events','DELETE') then
    raise exception 'Authenticated role can mutate append-only order events';
  end if;

  if has_table_privilege('authenticated','public.rubi_orders','INSERT')
     or has_table_privilege('authenticated','public.rubi_orders','UPDATE')
     or has_table_privilege('authenticated','public.rubi_orders','DELETE') then
    raise exception 'Authenticated role can mutate orders directly';
  end if;

  if exists (
    select 1 from pg_constraint
    where conrelid='public.rubi_orders'::regclass
      and conname in ('rubi_orders_paid_state_allowed','rubi_orders_fulfilled_state_allowed')
  ) then raise exception 'Paid/fulfilled states must remain unavailable in Sprint 382'; end if;

  raise notice 'Sprint 382 commerce spine catalog and privilege contract: PASS';
end $$;
