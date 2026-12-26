\set ON_ERROR_STOP on
begin;
select set_config('rubi.qa.master_id', :'master_id', true);
select set_config('rubi.qa.non_owner_id', :'non_owner_id', true);
select set_config('rubi.qa.category_id', :'category_id', true);
select set_config('rubi.qa.marketplace_id', :'marketplace_id', true);
create temporary table rubi_qa_temp_schema_bootstrap(id integer);
set local role service_role;

do $grants$
begin
  if not has_function_privilege('service_role','public.rubi_manage_catalog_product_audited(text,uuid,jsonb,uuid)','EXECUTE')
    or has_function_privilege('anon','public.rubi_manage_catalog_product_audited(text,uuid,jsonb,uuid)','EXECUTE')
    or has_function_privilege('authenticated','public.rubi_manage_catalog_product_audited(text,uuid,jsonb,uuid)','EXECUTE') then
    raise exception 'RUBI QA audited product RPC grants are incorrect';
  end if;
end
$grants$;

select set_config('rubi.qa.created_product_id', (public.rubi_manage_catalog_product_audited(
  'save', null,
  jsonb_build_object(
    'title','RUBI QA transaction success fixture',
    'description','Synthetic transaction-only product for local authorization and audit smoke.',
    'affiliate_url','https://example.test/rubi-qa-transaction',
    'current_price','21.90','status','active',
    'images',jsonb_build_array('https://images.example.test/rubi-qa-transaction.webp'),
    'free_shipping',false,
    'category_id',current_setting('rubi.qa.category_id'),
    'marketplace_id',current_setting('rubi.qa.marketplace_id')
  ),
  current_setting('rubi.qa.master_id')::uuid
)->>'id'), true);

do $owner_audit$
declare
  v_id uuid;
begin
  v_id:=current_setting('rubi.qa.created_product_id')::uuid;
  if not exists(select 1 from public.products where id=v_id and status='active') then
    raise exception 'Owner RPC did not create the expected active Marketplace product';
  end if;
  if not exists(select 1 from public.admin_audit_log
    where actor_user_id=current_setting('rubi.qa.master_id')::uuid
      and action_type='RUBI_PRODUCT_CREATED' and entity_type='product' and entity_id=v_id::text) then
    raise exception 'Owner product write did not atomically create its audit record';
  end if;
end
$owner_audit$;

do $non_owner$
begin
  begin
    perform public.rubi_manage_catalog_product_audited(
      'save',null,
      jsonb_build_object('title','RUBI QA unauthorized product','affiliate_url','https://example.test/nope',
        'current_price','9.90','status','active','images',jsonb_build_array(),
        'free_shipping',false,'category_id',current_setting('rubi.qa.category_id'),
        'marketplace_id',current_setting('rubi.qa.marketplace_id')),
      current_setting('rubi.qa.non_owner_id')::uuid
    );
    raise exception 'RUBI_QA_EXPECTED_NON_OWNER_DENIAL_NOT_RAISED';
  exception when others then
    if sqlerrm='RUBI_QA_EXPECTED_NON_OWNER_DENIAL_NOT_RAISED'
      or position('Owner authorization required' in sqlerrm)=0 then raise; end if;
  end;
end
$non_owner$;

do $invalid_payload$
begin
  begin
    perform public.rubi_manage_catalog_product_audited(
      'save',null,jsonb_build_object('title',' ','affiliate_url','not-https',
        'current_price','0','status','active','images',jsonb_build_array(),
        'free_shipping',false),current_setting('rubi.qa.master_id')::uuid
    );
    raise exception 'RUBI_QA_EXPECTED_INVALID_PAYLOAD_DENIAL_NOT_RAISED';
  exception when others then
    if sqlerrm='RUBI_QA_EXPECTED_INVALID_PAYLOAD_DENIAL_NOT_RAISED'
      or position('Invalid product data' in sqlerrm)=0 then raise; end if;
  end;
end
$invalid_payload$;

reset role;
create function pg_temp.rubi_qa_reject_product_audit() returns trigger
language plpgsql as $fn$
begin
  raise exception 'RUBI_QA_FORCED_AUDIT_FAILURE';
end
$fn$;
create trigger rubi_qa_force_product_audit_failure
before insert on public.admin_audit_log
for each row execute function pg_temp.rubi_qa_reject_product_audit();

set local role service_role;

do $atomic_rollback$
declare
  v_title text := 'RUBI QA forced audit rollback fixture';
begin
  begin
    perform public.rubi_manage_catalog_product_audited(
      'save',null,
      jsonb_build_object('title',v_title,'description','Must roll back when audit insert fails.',
        'affiliate_url','https://example.test/rubi-qa-rollback','current_price','18.90',
        'status','active','images',jsonb_build_array('https://images.example.test/rubi-qa-rollback.webp'),
        'free_shipping',false,'category_id',current_setting('rubi.qa.category_id'),
        'marketplace_id',current_setting('rubi.qa.marketplace_id')),
      current_setting('rubi.qa.master_id')::uuid
    );
    raise exception 'RUBI_QA_EXPECTED_AUDIT_FAILURE_NOT_RAISED';
  exception when others then
    if sqlerrm='RUBI_QA_EXPECTED_AUDIT_FAILURE_NOT_RAISED'
      or position('RUBI_QA_FORCED_AUDIT_FAILURE' in sqlerrm)=0 then raise; end if;
  end;
  if exists(select 1 from public.products where title=v_title) then
    raise exception 'Product survived a failed audit insert; transaction was not atomic';
  end if;
end
$atomic_rollback$;

rollback;
\echo 'PASS: audited product RPC grants, Owner success, non-Owner denial, invalid payload denial and product/audit atomic rollback on disposable PostgreSQL.'
