-- Sprint 382 PR B: atomic order creation. Additive and server-role only.
begin;
create or replace function public.rubi_create_order_from_cart_audited(
  p_user_id uuid,
  p_cart_id uuid,
  p_idempotency_key text,
  p_product_id uuid,
  p_title_snapshot text,
  p_image_snapshot text,
  p_unit_price_minor bigint,
  p_destination_host text
) returns jsonb
language plpgsql
security invoker
set search_path=''
as $function$
declare
  v_cart public.rubi_carts%rowtype;
  v_item public.rubi_cart_items%rowtype;
  v_order public.rubi_orders%rowtype;
  v_existing public.rubi_orders%rowtype;
  v_total bigint;
begin
  if p_user_id is null or p_cart_id is null or p_product_id is null
     or p_idempotency_key is null or length(btrim(p_idempotency_key)) not between 8 and 200
     or p_title_snapshot is null or length(btrim(p_title_snapshot)) not between 1 and 500
     or p_unit_price_minor is null or p_unit_price_minor <= 0
     or p_destination_host is null or length(btrim(p_destination_host)) not between 1 and 253 then
    raise exception 'Invalid commerce order input';
  end if;

  if to_regclass('public.feature_flags') is null
     or not exists(select 1 from public.feature_flags f where f.key='rubi_commerce_spine_v1' and f.is_enabled=true) then
    raise exception 'RUBI commerce spine is disabled';
  end if;

  select * into v_existing from public.rubi_orders
   where user_id=p_user_id and idempotency_key=p_idempotency_key;
  if found then
    if v_existing.cart_id is distinct from p_cart_id then
      raise exception 'Idempotency key already used for another cart';
    end if;
    return jsonb_build_object('order_id',v_existing.id,'status',v_existing.status,'total_minor',v_existing.total_minor,'replayed',true);
  end if;

  select * into v_cart from public.rubi_carts
   where id=p_cart_id and user_id=p_user_id and status='active' and currency='BRL'
   for update;
  if not found then raise exception 'Active cart not found'; end if;

  select * into v_item from public.rubi_cart_items
   where cart_id=p_cart_id;
  if not found then raise exception 'Cart is empty'; end if;
  if exists(select 1 from public.rubi_cart_items where cart_id=p_cart_id and id<>v_item.id)
     or v_item.source_kind<>'hub_product'
     or v_item.hub_product_id is distinct from p_product_id
     or v_item.marketplace_product_id is not null then
    raise exception 'Only one verified hub product can be checked out in this provider flow';
  end if;
  if v_item.quantity not between 1 and 100 then raise exception 'Invalid cart quantity'; end if;
  v_total:=p_unit_price_minor*v_item.quantity;
  if v_total<=0 or v_total>9000000000000000 then raise exception 'Order total outside supported range'; end if;

  insert into public.rubi_orders(
    user_id,cart_id,status,currency,subtotal_minor,discount_minor,shipping_minor,tax_minor,total_minor,idempotency_key
  ) values (
    p_user_id,p_cart_id,'draft','BRL',v_total,0,0,0,v_total,p_idempotency_key
  ) returning * into v_order;

  insert into public.rubi_order_items(
    order_id,source_kind,hub_product_id,quantity,title_snapshot,image_snapshot,
    unit_price_minor,line_total_minor,currency,destination_host_snapshot
  ) values (
    v_order.id,'hub_product',p_product_id,v_item.quantity,p_title_snapshot,p_image_snapshot,
    p_unit_price_minor,v_total,'BRL',lower(p_destination_host)
  );

  update public.rubi_orders set status='pending_payment',updated_at=now()
   where id=v_order.id returning * into v_order;

  insert into public.rubi_order_events(
    order_id,event_type,from_status,to_status,actor_user_id,actor_kind,source,idempotency_key,metadata
  ) values (
    v_order.id,'order_status_changed','draft','pending_payment',p_user_id,'consumer','rubi',
    p_idempotency_key||':pending',jsonb_build_object('checkout_reference_present',false)
  );

  insert into public.admin_audit_log(
    actor_user_id,action_type,entity_type,entity_id,previous_value,new_value
  ) values (
    p_user_id,'RUBI_ORDER_CREATED','rubi_orders',v_order.id,
    jsonb_build_object('status','draft'),
    jsonb_build_object('status','pending_payment','cart_id',p_cart_id,'idempotency_key',p_idempotency_key)
  );

  return jsonb_build_object('order_id',v_order.id,'status',v_order.status,'total_minor',v_order.total_minor,'replayed',false);
end;
$function$;

revoke all on function public.rubi_create_order_from_cart_audited(uuid,uuid,text,uuid,text,text,bigint,text)
 from public,anon,authenticated;
grant execute on function public.rubi_create_order_from_cart_audited(uuid,uuid,text,uuid,text,text,bigint,text)
 to service_role;
comment on function public.rubi_create_order_from_cart_audited(uuid,uuid,text,uuid,text,text,bigint,text)
 is 'Atomic order and item creation with pending_payment event and audit; does not confirm payment.';
commit;