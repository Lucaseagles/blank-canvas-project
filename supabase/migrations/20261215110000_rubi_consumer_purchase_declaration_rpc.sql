-- Sprint 382: server-recorded checkout intent and authenticated consumer declaration.
-- Intent/return/declaration are behavioral claims, never payment evidence.
begin;

-- Client analytics inserts are intentionally unable to mint this server-owned
-- intent event. The RPC records it for the current JWT identity (or anonymous
-- session) and returns the database-generated opaque event ID.
drop policy if exists "Users can insert their own events" on public.analytics_events;
create policy "Users can insert their own events"
  on public.analytics_events
  for insert to authenticated
  with check (auth.uid() = user_id and event_type <> 'checkout_intent_recorded');

drop policy if exists "Anonymous events must be unattributed" on public.analytics_events;
create policy "Anonymous events must be unattributed"
  on public.analytics_events
  for insert to anon
  with check (user_id is null and event_type <> 'checkout_intent_recorded');

create or replace function public.rubi_record_checkout_intent(
  p_product_id uuid,
  p_origin text
)
returns uuid
language plpgsql
security definer
set search_path=''
as $function$
declare
  v_event_id uuid;
begin
  -- Anonymous visitors may browse and continue to external checkout, but a
  -- durable declaration is intentionally available only to the same signed-in
  -- identity that initiated the journey.
  if auth.uid() is null then
    return null;
  end if;

  if p_product_id is null then
    raise exception 'invalid_checkout_product' using errcode='22023';
  end if;
  if p_origin is null or p_origin not in ('store','partner') then
    raise exception 'invalid_checkout_origin' using errcode='22023';
  end if;
  if not exists (select 1 from public.hub_products hp where hp.id = p_product_id) then
    raise exception 'unknown_hub_product' using errcode='22023';
  end if;

  insert into public.analytics_events(user_id,event_type,product_id,metadata)
  values (
    auth.uid(),
    'checkout_intent_recorded',
    p_product_id,
    pg_catalog.jsonb_build_object(
      'event_schema_version',1,
      'origin',p_origin,
      'intent_source','rubi_server_rpc',
      'payment_status','unknown'
    )
  )
  returning id into v_event_id;

  update public.analytics_events
  set metadata = metadata || pg_catalog.jsonb_build_object('journey_attempt_id',v_event_id)
  where id = v_event_id;

  return v_event_id;
end;
$function$;

revoke all on function public.rubi_record_checkout_intent(uuid,text) from public;
grant execute on function public.rubi_record_checkout_intent(uuid,text) to anon, authenticated;

create or replace function public.rubi_submit_consumer_purchase_declaration(
  p_product_id uuid,
  p_journey_attempt_id uuid,
  p_origin text
)
returns jsonb
language plpgsql
security invoker
set search_path=''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_existing_id uuid;
  v_event_id uuid;
begin
  if v_user_id is null then
    raise exception 'authentication_required' using errcode='42501';
  end if;

  if p_product_id is null or p_journey_attempt_id is null then
    raise exception 'invalid_declaration_reference' using errcode='22023';
  end if;

  if p_origin is null or p_origin not in ('store','partner') then
    raise exception 'invalid_declaration_origin' using errcode='22023';
  end if;

  if not exists (
    select 1 from public.hub_products hp where hp.id = p_product_id
  ) then
    raise exception 'unknown_hub_product' using errcode='22023';
  end if;

  -- The declaration must reference a checkout-intent event recorded for this
  -- same authenticated user, HUB product and attempt. A browser UUID alone is
  -- not accepted as proof that RUBI observed the outbound attempt.
  if not exists (
    select 1
    from public.analytics_events ae
    where ae.id = p_journey_attempt_id
      and ae.event_type = 'checkout_intent_recorded'
      and ae.product_id = p_product_id
      and ae.metadata->>'journey_attempt_id' = p_journey_attempt_id::text
      and ae.metadata->>'origin' = p_origin
      and ae.user_id = v_user_id
  ) then
    raise exception 'checkout_attempt_not_found_for_user' using errcode='42501';
  end if;

  -- Serialize retries for this user/attempt without introducing another ledger.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_user_id::text || ':' || p_journey_attempt_id::text, 0)
  );

  select ae.id into v_existing_id
  from public.analytics_events ae
  where ae.user_id = v_user_id
    and ae.event_type = 'purchase_declaration_submitted'
    and ae.metadata->>'journey_attempt_id' = p_journey_attempt_id::text
  order by ae.created_at asc
  limit 1;

  if v_existing_id is not null then
    return pg_catalog.jsonb_build_object(
      'recorded', false,
      'duplicate', true,
      'event_id', v_existing_id
    );
  end if;

  insert into public.analytics_events (
    user_id,
    event_type,
    metadata
  ) values (
    v_user_id,
    'purchase_declaration_submitted',
    pg_catalog.jsonb_build_object(
      'event_schema_version', 1,
      'product_id', p_product_id,
      'journey_attempt_id', p_journey_attempt_id,
      'origin', p_origin,
      'source', case when p_origin = 'partner' then 'rubi_partner' else 'rubi_store' end,
      'declaration_type', 'consumer_self_declaration',
      'reconciliation_status', 'awaiting_external_reconciliation',
      'payment_status', 'unknown'
    )
  )
  returning id into v_event_id;

  return pg_catalog.jsonb_build_object(
    'recorded', true,
    'duplicate', false,
    'event_id', v_event_id
  );
end;
$function$;

revoke all on function public.rubi_submit_consumer_purchase_declaration(uuid,uuid,text) from public, anon;
grant execute on function public.rubi_submit_consumer_purchase_declaration(uuid,uuid,text) to authenticated;

commit;
