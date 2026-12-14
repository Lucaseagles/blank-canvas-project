-- Sprint 382 / PR A: persistent commerce spine.
-- This migration is additive only. It does not confirm payment, create commissions,
-- alter partner acquisition, or write to the connected production database.
-- Browser roles are read-only; all mutations belong to trusted server functions.
begin;

create table public.rubi_carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'active'
    check (status in ('active','converted','abandoned')),
  currency text not null default 'BRL'
    check (currency ~ '^[A-Z]{3}$'),
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index rubi_carts_one_active_per_user_currency
  on public.rubi_carts(user_id,currency) where status='active';
create index rubi_carts_user_updated_idx
  on public.rubi_carts(user_id,updated_at desc);

create table public.rubi_cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.rubi_carts(id) on delete cascade,
  source_kind text not null
    check (source_kind in ('hub_product','marketplace_product')),
  hub_product_id uuid references public.hub_products(id) on delete restrict,
  marketplace_product_id uuid references public.products(id) on delete restrict,
  quantity integer not null check (quantity between 1 and 100),
  title_snapshot text not null check (length(btrim(title_snapshot)) between 1 and 500),
  image_snapshot text,
  unit_price_minor bigint not null check (unit_price_minor > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rubi_cart_items_exact_catalog_fk check (
    (source_kind='hub_product' and hub_product_id is not null and marketplace_product_id is null)
    or
    (source_kind='marketplace_product' and marketplace_product_id is not null and hub_product_id is null)
  )
);

create unique index rubi_cart_items_hub_identity
  on public.rubi_cart_items(cart_id,hub_product_id) where source_kind='hub_product';
create unique index rubi_cart_items_marketplace_identity
  on public.rubi_cart_items(cart_id,marketplace_product_id) where source_kind='marketplace_product';
create index rubi_cart_items_cart_idx on public.rubi_cart_items(cart_id);

create table public.rubi_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  cart_id uuid references public.rubi_carts(id) on delete set null,
  status text not null default 'draft'
    check (status in ('draft','pending_payment','redirected','cancelled','expired')),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  subtotal_minor bigint not null check (subtotal_minor >= 0),
  discount_minor bigint not null default 0 check (discount_minor >= 0),
  shipping_minor bigint not null default 0 check (shipping_minor >= 0),
  tax_minor bigint not null default 0 check (tax_minor >= 0),
  total_minor bigint not null check (total_minor >= 0),
  idempotency_key text not null check (length(btrim(idempotency_key)) between 8 and 200),
  checkout_reference text,
  checkout_redirected_at timestamptz,
  -- Optional attribution reference only. It is not a sale or commission.
  partner_acquisition_customer_user_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rubi_orders_total_nonnegative check (
    total_minor = subtotal_minor - discount_minor + shipping_minor + tax_minor
    and total_minor >= 0
  ),
  constraint rubi_orders_redirect_state_check check (
    status<>'redirected' or checkout_redirected_at is not null
  ),
  constraint rubi_orders_checkout_reference_nonempty check (
    checkout_reference is null or length(btrim(checkout_reference)) between 1 and 200
  )
);

-- The current production catalog may not contain the acquisition relation.
-- Preserve the optional first-touch reference without fabricating that table.
-- Add the FK only in environments where the canonical relation exists.
do $acquisition_fk$
begin
  if to_regclass('public.hub_partner_customer_acquisitions') is not null
     and not exists (
       select 1 from pg_constraint
       where conname='rubi_orders_partner_acquisition_fk'
         and conrelid='public.rubi_orders'::regclass
     ) then
    alter table public.rubi_orders
      add constraint rubi_orders_partner_acquisition_fk
      foreign key (partner_acquisition_customer_user_id)
      references public.hub_partner_customer_acquisitions(customer_user_id)
      on delete set null;
  end if;
end;
$acquisition_fk$;

create unique index rubi_orders_user_idempotency
  on public.rubi_orders(user_id,idempotency_key);
create index rubi_orders_user_created_idx on public.rubi_orders(user_id,created_at desc);
create index rubi_orders_status_created_idx on public.rubi_orders(status,created_at);

create table public.rubi_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.rubi_orders(id) on delete restrict,
  source_kind text not null
    check (source_kind in ('hub_product','marketplace_product')),
  hub_product_id uuid references public.hub_products(id) on delete restrict,
  marketplace_product_id uuid references public.products(id) on delete restrict,
  quantity integer not null check (quantity between 1 and 100),
  title_snapshot text not null check (length(btrim(title_snapshot)) between 1 and 500),
  image_snapshot text,
  unit_price_minor bigint not null check (unit_price_minor > 0),
  line_total_minor bigint not null check (line_total_minor > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  supplier_name_snapshot text,
  destination_host_snapshot text,
  created_at timestamptz not null default now(),
  constraint rubi_order_items_exact_catalog_fk check (
    (source_kind='hub_product' and hub_product_id is not null and marketplace_product_id is null)
    or
    (source_kind='marketplace_product' and marketplace_product_id is not null and hub_product_id is null)
  ),
  constraint rubi_order_items_line_total_check
    check (line_total_minor = unit_price_minor * quantity)
);

create index rubi_order_items_order_idx on public.rubi_order_items(order_id);

create table public.rubi_order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.rubi_orders(id) on delete restrict,
  event_type text not null check (event_type ~ '^[a-z][a-z0-9_]{1,79}$'),
  from_status text,
  to_status text,
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_kind text not null check (actor_kind in ('consumer','server','owner','system')),
  source text not null check (source in ('rubi','provider_return','manual_review','system')),
  idempotency_key text not null check (length(btrim(idempotency_key)) between 8 and 200),
  evidence_reference text,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata)='object'),
  created_at timestamptz not null default now(),
  unique(order_id,idempotency_key)
);

create index rubi_order_events_order_created_idx
  on public.rubi_order_events(order_id,created_at,id);

create or replace function public.rubi_reject_order_event_mutation()
returns trigger
language plpgsql
security invoker
set search_path=''
as $function$
begin
  raise exception 'rubi_order_events is append-only';
end;
$function$;

create trigger rubi_order_events_append_only
before update or delete on public.rubi_order_events
for each row execute function public.rubi_reject_order_event_mutation();

alter table public.rubi_carts enable row level security;
alter table public.rubi_cart_items enable row level security;
alter table public.rubi_orders enable row level security;
alter table public.rubi_order_items enable row level security;
alter table public.rubi_order_events enable row level security;

-- Consumers and the single Shadow Master can read; no browser role can mutate.
create policy rubi_carts_read_owner_or_consumer on public.rubi_carts
for select to authenticated
using (
  user_id=auth.uid()
  or exists(select 1 from public.user_roles ur where ur.user_id=auth.uid() and ur.role='owner')
);
create policy rubi_cart_items_read_owner_or_consumer on public.rubi_cart_items
for select to authenticated
using (
  exists(select 1 from public.rubi_carts c where c.id=cart_id and (
    c.user_id=auth.uid()
    or exists(select 1 from public.user_roles ur where ur.user_id=auth.uid() and ur.role='owner')
  ))
);
create policy rubi_orders_read_owner_or_consumer on public.rubi_orders
for select to authenticated
using (
  user_id=auth.uid()
  or exists(select 1 from public.user_roles ur where ur.user_id=auth.uid() and ur.role='owner')
);
create policy rubi_order_items_read_owner_or_consumer on public.rubi_order_items
for select to authenticated
using (
  exists(select 1 from public.rubi_orders o where o.id=order_id and (
    o.user_id=auth.uid()
    or exists(select 1 from public.user_roles ur where ur.user_id=auth.uid() and ur.role='owner')
  ))
);
create policy rubi_order_events_read_owner_or_consumer on public.rubi_order_events
for select to authenticated
using (
  exists(select 1 from public.rubi_orders o where o.id=order_id and (
    o.user_id=auth.uid()
    or exists(select 1 from public.user_roles ur where ur.user_id=auth.uid() and ur.role='owner')
  ))
);

revoke all on public.rubi_carts,public.rubi_cart_items,public.rubi_orders,
  public.rubi_order_items,public.rubi_order_events from public,anon,authenticated;
grant select on public.rubi_carts,public.rubi_cart_items,public.rubi_orders,
  public.rubi_order_items,public.rubi_order_events to authenticated;
grant select,insert,update,delete on public.rubi_carts,public.rubi_cart_items,
  public.rubi_orders,public.rubi_order_items to service_role;
grant select,insert on public.rubi_order_events to service_role;
revoke update,delete,truncate on public.rubi_order_events from service_role;

comment on table public.rubi_carts is
  'Sprint 382 commerce intent only. No payment, commission, payout or settlement semantics.';
comment on table public.rubi_cart_items is
  'Catalog identity is source_kind plus exactly one catalog FK; prices are display snapshots only.';
comment on table public.rubi_orders is
  'Persistent order snapshot. Paid/fulfilled/refunded states are intentionally unavailable until a later verified payment sprint.';
comment on column public.rubi_orders.partner_acquisition_customer_user_id is
  'Optional reference to immutable first-touch acquisition; not a sale or commission.';
comment on table public.rubi_order_items is
  'Immutable order item snapshots in minor currency units; no commission or supplier cost.';
comment on table public.rubi_order_events is
  'Append-only order event history. Checkout redirect never proves payment.';

-- Reuse the existing flag registry when present. It is not part of every
-- disposable bootstrap snapshot, so absence must not fabricate a second registry.
do $feature_flag$
begin
  if to_regclass('public.feature_flags') is not null then
    execute $sql$
      insert into public.feature_flags(key,is_enabled)
      values ('rubi_commerce_spine_v1',false)
      on conflict(key) do nothing
    $sql$;
  end if;
end;
$feature_flag$;

-- Trusted server-only transition RPC. Payment confirmation is intentionally
-- absent from the state machine; redirect is only evidence of navigation.
create or replace function public.rubi_transition_order_audited(
  p_order_id uuid,
  p_expected_status text,
  p_next_status text,
  p_actor uuid,
  p_event_idempotency_key text,
  p_checkout_reference text default null,
  p_evidence_reference text default null,
  p_source text default 'rubi'
) returns jsonb
language plpgsql
security invoker
set search_path=''
as $function$
declare
  v_order public.rubi_orders%rowtype;
  v_existing public.rubi_order_events%rowtype;
  v_actor_kind text;
  v_allowed boolean:=false;
begin
  if p_order_id is null or p_actor is null
     or p_event_idempotency_key is null
     or length(btrim(p_event_idempotency_key)) not between 8 and 200
     or p_source not in ('rubi','system') then
    raise exception 'Invalid order transition request';
  end if;

  select * into v_order
  from public.rubi_orders
  where id=p_order_id
  for update;
  if not found then raise exception 'Order not found'; end if;

  if exists(select 1 from public.user_roles r where r.user_id=p_actor and r.role='owner') then
    v_actor_kind:='owner';
  elsif v_order.user_id=p_actor then
    v_actor_kind:='consumer';
  else
    raise exception 'Order transition actor is not authorized';
  end if;

  select * into v_existing
  from public.rubi_order_events
  where order_id=p_order_id and idempotency_key=p_event_idempotency_key;
  if found then
    if v_existing.to_status is distinct from p_next_status then
      raise exception 'Order event idempotency key reused for a different transition';
    end if;
    return jsonb_build_object('order_id',p_order_id,'status',v_order.status,'replayed',true);
  end if;

  if v_order.status is distinct from p_expected_status then
    raise exception 'Order status changed; reload before retrying';
  end if;

  v_allowed :=
    (v_order.status='draft' and p_next_status in ('pending_payment','cancelled','expired'))
    or (v_order.status='pending_payment' and p_next_status in ('redirected','cancelled','expired'))
    or (v_order.status='redirected' and p_next_status in ('cancelled','expired'));
  if not v_allowed then raise exception 'Invalid order status transition'; end if;

  if p_next_status='redirected' and (
    p_checkout_reference is null or length(btrim(p_checkout_reference)) not between 1 and 200
  ) then raise exception 'Redirect requires an external checkout reference'; end if;

  update public.rubi_orders
  set status=p_next_status,
      checkout_reference=case when p_next_status='redirected' then p_checkout_reference else checkout_reference end,
      checkout_redirected_at=case when p_next_status='redirected' then now() else checkout_redirected_at end,
      updated_at=now()
  where id=p_order_id
  returning * into v_order;

  insert into public.rubi_order_events(
    order_id,event_type,from_status,to_status,actor_user_id,actor_kind,source,
    idempotency_key,evidence_reference,metadata
  ) values(
    p_order_id,'order_status_changed',p_expected_status,p_next_status,p_actor,v_actor_kind,p_source,
    p_event_idempotency_key,nullif(btrim(p_evidence_reference),''),
    jsonb_build_object('checkout_reference_present',p_checkout_reference is not null)
  );

  insert into public.admin_audit_log(
    actor_user_id,action_type,entity_type,entity_id,previous_value,new_value
  ) values(
    p_actor,'RUBI_ORDER_STATUS_CHANGED','rubi_orders',p_order_id::text,
    jsonb_build_object('status',p_expected_status),
    jsonb_build_object('status',v_order.status,'event_idempotency_key',p_event_idempotency_key)
  );

  return jsonb_build_object('order_id',p_order_id,'status',v_order.status,'replayed',false);
end;
$function$;

revoke all on function public.rubi_transition_order_audited(uuid,text,text,uuid,text,text,text,text)
  from public,anon,authenticated;
grant execute on function public.rubi_transition_order_audited(uuid,text,text,uuid,text,text,text,text)
  to service_role;

comment on function public.rubi_transition_order_audited(uuid,text,text,uuid,text,text,text,text)
  is 'Idempotent server-only state transition with append-only event and atomic admin audit; never confirms payment.';

commit;
