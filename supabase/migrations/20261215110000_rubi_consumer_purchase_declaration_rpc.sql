-- Sprint 382: authenticated, idempotent consumer purchase declaration.
-- This records a consumer claim only. It never confirms an order or payment.
begin;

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
    event_name,
    product_id,
    source,
    metadata
  ) values (
    v_user_id,
    'purchase_declaration_submitted',
    'purchase_declaration_submitted',
    p_product_id,
    case when p_origin = 'partner' then 'rubi_partner' else 'rubi_store' end,
    pg_catalog.jsonb_build_object(
      'event_schema_version', 1,
      'product_id', p_product_id,
      'journey_attempt_id', p_journey_attempt_id,
      'origin', p_origin,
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
