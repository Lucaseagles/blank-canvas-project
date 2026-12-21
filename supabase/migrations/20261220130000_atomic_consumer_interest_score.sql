-- Atomic, owner-session-verified interest scoring.
-- The RPC is callable only by the server-side service role. The server action
-- verifies the caller's JWT subject before invoking it.
create or replace function public.increment_user_interest_score(
  p_user_id uuid,
  p_category_id uuid,
  p_delta numeric
)
returns numeric
language plpgsql
security invoker
set search_path = public
as $function$
declare
  v_score numeric;
begin
  if p_user_id is null or p_category_id is null then
    raise exception 'user and category are required';
  end if;

  if p_delta is null or p_delta < -1000 or p_delta > 1000 then
    raise exception 'interest delta is outside the permitted range';
  end if;

  insert into public.user_interests (user_id, category_id, score, updated_at)
  values (p_user_id, p_category_id, p_delta, timezone('utc', now()))
  on conflict (user_id, category_id)
  do update set
    score = coalesce(public.user_interests.score, 0) + excluded.score,
    updated_at = timezone('utc', now())
  returning score into v_score;

  return v_score;
end;
$function$;

revoke all on function public.increment_user_interest_score(uuid, uuid, numeric) from public;
revoke all on function public.increment_user_interest_score(uuid, uuid, numeric) from anon, authenticated;
grant execute on function public.increment_user_interest_score(uuid, uuid, numeric) to service_role;

comment on function public.increment_user_interest_score(uuid, uuid, numeric)
  is 'Atomically increments a consumer category-interest score; invoke only after server-side session ownership verification.';


-- Atomically record a consumer interest signal and update its category score.
-- The caller must verify the authenticated JWT subject before using service_role.
create or replace function public.record_consumer_interest_signal(
  p_user_id uuid,
  p_category_id uuid,
  p_event_type text,
  p_delta numeric,
  p_metadata jsonb default '{}'::jsonb
)
returns numeric
language plpgsql
security invoker
set search_path = public
as $function$
declare
  v_score numeric;
begin
  if p_user_id is null or p_category_id is null then
    raise exception 'user and category are required';
  end if;

  if p_event_type not in ('view', 'click', 'favorite', 'video_start', 'video_complete') then
    raise exception 'unsupported consumer interest event';
  end if;

  if p_delta is null or p_delta < -1000 or p_delta > 1000 then
    raise exception 'interest delta is outside the permitted range';
  end if;

  if p_metadata is null or jsonb_typeof(p_metadata) <> 'object' then
    raise exception 'metadata must be a JSON object';
  end if;

  insert into public.analytics_events (user_id, event_type, category_id, metadata)
  values (p_user_id, p_event_type, p_category_id, p_metadata);

  insert into public.user_interests (user_id, category_id, score, updated_at)
  values (p_user_id, p_category_id, p_delta, timezone('utc', now()))
  on conflict (user_id, category_id)
  do update set
    score = coalesce(public.user_interests.score, 0) + excluded.score,
    updated_at = timezone('utc', now())
  returning score into v_score;

  return v_score;
end;
$function$;

revoke all on function public.record_consumer_interest_signal(uuid, uuid, text, numeric, jsonb) from public;
revoke all on function public.record_consumer_interest_signal(uuid, uuid, text, numeric, jsonb) from anon, authenticated;
grant execute on function public.record_consumer_interest_signal(uuid, uuid, text, numeric, jsonb) to service_role;

comment on function public.record_consumer_interest_signal(uuid, uuid, text, numeric, jsonb)
  is 'Atomically records a consumer analytics signal and increments category interest; invoke only after server-side session ownership verification.';
