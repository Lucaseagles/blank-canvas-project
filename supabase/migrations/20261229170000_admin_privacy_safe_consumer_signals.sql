-- Aggregate-only operational visibility for Favorites and History.
-- No user IDs, search terms, product-level activity or raw event rows are returned.

create or replace function public.rubi_get_consumer_signal_aggregates(
  p_actor uuid
) returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  snapshot_at timestamptz := now();
  result jsonb;
begin
  if p_actor is null or not exists (
    select 1 from public.user_roles ur
    where ur.user_id = p_actor and ur.role = 'owner'
  ) then
    raise exception 'Owner authorization required';
  end if;

  with recent_activity as (
    select user_id from public.favorites
      where created_at >= snapshot_at - interval '30 days'
    union
    select user_id from public.browsing_history
      where viewed_at >= snapshot_at - interval '30 days'
    union
    select user_id from public.search_history
      where created_at >= snapshot_at - interval '30 days'
    union
    select user_id from public.user_interests
      where updated_at >= snapshot_at - interval '30 days'
  )
  select jsonb_build_object(
    'snapshot_at', snapshot_at,
    'favorites_total', (select count(*) from public.favorites),
    'favorites_30d', (select count(*) from public.favorites where created_at >= snapshot_at - interval '30 days'),
    'history_total', (select count(*) from public.browsing_history),
    'history_30d', (select count(*) from public.browsing_history where viewed_at >= snapshot_at - interval '30 days'),
    'searches_total', (select count(*) from public.search_history),
    'searches_30d', (select count(*) from public.search_history where created_at >= snapshot_at - interval '30 days'),
    'hidden_recent_total', (select count(*) from public.hidden_from_recently_viewed),
    'interest_profiles_total', (select count(distinct user_id) from public.user_interests),
    'active_users_30d', (select count(*) from recent_activity)
  ) into result;

  return result;
end;
$$;

revoke all on function public.rubi_get_consumer_signal_aggregates(uuid)
  from public, anon, authenticated;
grant execute on function public.rubi_get_consumer_signal_aggregates(uuid)
  to service_role;

comment on function public.rubi_get_consumer_signal_aggregates(uuid) is
  'Owner-only aggregate metrics for consumer favorites/history/search. Never returns user IDs, raw queries or individual activity rows.';

do $verify$
begin
  if has_function_privilege('anon', 'public.rubi_get_consumer_signal_aggregates(uuid)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.rubi_get_consumer_signal_aggregates(uuid)', 'EXECUTE') then
    raise exception 'Consumer aggregate RPC must not be callable by browser roles';
  end if;
  if not has_function_privilege('service_role', 'public.rubi_get_consumer_signal_aggregates(uuid)', 'EXECUTE') then
    raise exception 'Trusted server role must be able to read aggregate metrics';
  end if;
end
$verify$;
