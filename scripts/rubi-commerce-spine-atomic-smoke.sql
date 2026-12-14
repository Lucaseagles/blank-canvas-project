-- Runtime smoke for the atomic order RPC. Disposable PostgreSQL only; all fixtures roll back.
begin;
set local role service_role;
do $$
declare
  v_user uuid:=gen_random_uuid();
  v_product uuid:=gen_random_uuid();
  v_cart uuid;
  v_result jsonb;
  v_replay jsonb;
  v_order uuid;
  v_count integer;
begin
  insert into auth.users(id) values(v_user);
  insert into public.hub_products(id) values(v_product);
  insert into public.feature_flags(key,is_enabled) values('rubi_commerce_spine_v1',true)
    on conflict(key) do update set is_enabled=true;
  insert into public.rubi_carts(user_id,currency) values(v_user,'BRL') returning id into v_cart;
  insert into public.rubi_cart_items(
    cart_id,source_kind,hub_product_id,quantity,title_snapshot,unit_price_minor,currency
  ) values(v_cart,'hub_product',v_product,2,'Produto de teste',1250,'BRL');

  v_result:=public.rubi_create_order_from_cart_audited(
    v_user,v_cart,'atomic-smoke-key-001',v_product,'Produto de teste',null,1250,'checkout.example'
  );
  v_order:=(v_result->>'order_id')::uuid;
  if v_result->>'status'<>'pending_payment' or (v_result->>'total_minor')::bigint<>2500 then
    raise exception 'Atomic order result mismatch: %',v_result;
  end if;
  select count(*) into v_count from public.rubi_order_items where order_id=v_order;
  if v_count<>1 then raise exception 'Expected exactly one order item, got %',v_count; end if;
  select count(*) into v_count from public.rubi_order_events
   where order_id=v_order and from_status='draft' and to_status='pending_payment';
  if v_count<>1 then raise exception 'Expected one pending event, got %',v_count; end if;
  select count(*) into v_count from public.admin_audit_log
   where entity_id=v_order and action_type='RUBI_ORDER_CREATED';
  if v_count<>1 then raise exception 'Expected one atomic audit row, got %',v_count; end if;

  v_replay:=public.rubi_create_order_from_cart_audited(
    v_user,v_cart,'atomic-smoke-key-001',v_product,'Produto de teste',null,1250,'checkout.example'
  );
  if v_replay->>'order_id'<>v_order::text or v_replay->>'replayed'<>'true' then
    raise exception 'Idempotent replay mismatch: %',v_replay;
  end if;

  begin
    perform public.rubi_create_order_from_cart_audited(
      v_user,v_cart,'atomic-smoke-key-001',gen_random_uuid(),'Produto divergente',null,1250,'checkout.example'
    );
    raise exception 'Expected idempotency/cart identity mismatch to fail';
  exception when others then
    if sqlerrm='Expected idempotency/cart identity mismatch to fail' then raise; end if;
  end;

  update public.feature_flags set is_enabled=false where key='rubi_commerce_spine_v1';
  begin
    perform public.rubi_create_order_from_cart_audited(
      v_user,v_cart,'atomic-smoke-key-002',v_product,'Produto de teste',null,1250,'checkout.example'
    );
    raise exception 'Expected disabled feature flag to reject order creation';
  exception when others then
    if sqlerrm='Expected disabled feature flag to reject order creation' then raise; end if;
  end;
  raise notice 'Atomic commerce order RPC runtime contract: PASS';
end $$;
rollback;
