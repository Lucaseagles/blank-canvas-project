\set ON_ERROR_STOP on
begin;

select set_config('rubi.qa.master_id', :'master_id', true);
select set_config('rubi.qa.non_owner_id', :'non_owner_id', true);
select set_config('rubi.qa.hub_product_id', :'hub_product_id', true);

with fixture as (
  insert into public.products(id,title,current_price,status,slug)
  values(
    current_setting('rubi.qa.hub_product_id')::uuid,
    'RUBI QA video multicatalog Marketplace fixture',
    29.90,
    'active',
    'rubi-qa-video-multicatalog-' || replace(gen_random_uuid()::text,'-','')
  )
  returning id
)
select set_config('rubi.qa.marketplace_product_id',id::text,true) from fixture;

create function pg_temp.rubi_qa_fail_video_catalog_audit()
returns trigger
language plpgsql
set search_path=''
as $fn$
begin
  if new.action_type='RUBI_VIDEO_CATALOG_ASSOCIATIONS_SET'
     and current_setting('rubi.qa.fail_video_catalog_audit',true)='on' then
    raise exception 'QA forced video catalog audit failure';
  end if;
  return new;
end;
$fn$;

create trigger rubi_qa_fail_video_catalog_audit
before insert on public.admin_audit_log
for each row execute function pg_temp.rubi_qa_fail_video_catalog_audit();

set local role service_role;

do $qa$
declare
  v_master uuid := current_setting('rubi.qa.master_id')::uuid;
  v_non_owner uuid := current_setting('rubi.qa.non_owner_id')::uuid;
  v_marketplace uuid := current_setting('rubi.qa.marketplace_product_id')::uuid;
  v_hub uuid := current_setting('rubi.qa.hub_product_id')::uuid;
  v_video_id uuid;
  v_result jsonb;
  v_count integer;
  v_before integer;
  v_failed boolean;
begin
  -- Authz: authenticated non-owner actor is rejected even through service_role.
  v_failed := false;
  begin
    perform public.rubi_manage_video_multicatalog_audited(
      'save',null,
      jsonb_build_object('title','Non-owner must fail','status','draft','external_url','https://cdn.example.test/non-owner.mp4'),
      '[]'::jsonb,v_non_owner
    );
  exception when others then
    if sqlerrm <> 'Owner authorization required' then raise; end if;
    v_failed := true;
  end;
  if not v_failed then raise exception 'QA failure: non-owner was allowed to save a video'; end if;

  -- A single video can link to one Marketplace product and one RUBI Store product.
  v_result := public.rubi_manage_video_multicatalog_audited(
    'save',null,
    jsonb_build_object('title','Mixed catalog video QA','status','draft','external_url','https://cdn.example.test/mixed-catalog.mp4'),
    jsonb_build_array(
      jsonb_build_object('source_kind','marketplace_product','product_id',v_marketplace::text),
      jsonb_build_object('source_kind','hub_product','hub_product_id',v_hub::text)
    ),v_master
  );
  v_video_id := (v_result->>'id')::uuid;
  if v_video_id is null then raise exception 'QA failure: mixed-catalog save returned no video id'; end if;
  select count(*) into v_count from public.video_products
    where video_id=v_video_id
      and ((source_kind='marketplace_product' and product_id=v_marketplace and hub_product_id is null)
        or (source_kind='hub_product' and product_id is null and hub_product_id=v_hub));
  if v_count<>2 then raise exception 'QA failure: expected exactly two typed catalog associations, got %',v_count; end if;
  if not exists(select 1 from public.admin_audit_log
    where entity_type='video' and entity_id=v_video_id::text and action_type='RUBI_VIDEO_CATALOG_ASSOCIATIONS_SET') then
    raise exception 'QA failure: catalog association audit event missing';
  end if;

  -- Duplicate refs and cross-catalog-shaped refs must fail closed.
  v_failed := false;
  begin
    perform public.rubi_manage_video_multicatalog_audited(
      'save',null,
      jsonb_build_object('title','Duplicate refs QA','status','draft','external_url','https://cdn.example.test/duplicate.mp4'),
      jsonb_build_array(
        jsonb_build_object('source_kind','marketplace_product','product_id',v_marketplace::text),
        jsonb_build_object('source_kind','marketplace_product','product_id',v_marketplace::text)
      ),v_master
    );
  exception when others then
    if sqlerrm <> 'Duplicate marketplace product association' then raise; end if;
    v_failed := true;
  end;
  if not v_failed then raise exception 'QA failure: duplicate Marketplace reference was accepted'; end if;

  v_failed := false;
  begin
    perform public.rubi_manage_video_multicatalog_audited(
      'save',null,
      jsonb_build_object('title','Wrong catalog shape QA','status','draft','external_url','https://cdn.example.test/wrong-shape.mp4'),
      jsonb_build_array(jsonb_build_object('source_kind','marketplace_product','hub_product_id',v_hub::text)),v_master
    );
  exception when others then
    if sqlerrm <> 'Video product reference must identify exactly one catalog' then raise; end if;
    v_failed := true;
  end;
  if not v_failed then raise exception 'QA failure: cross-catalog-shaped reference was accepted'; end if;

  -- Duplicate RUBI Store refs must fail closed independently of Marketplace uniqueness.
  v_failed := false;
  begin
    perform public.rubi_manage_video_multicatalog_audited(
      'save',null,
      jsonb_build_object('title','Duplicate Hub refs QA','status','draft','external_url','https://cdn.example.test/duplicate-hub.mp4'),
      jsonb_build_array(
        jsonb_build_object('source_kind','hub_product','hub_product_id',v_hub::text),
        jsonb_build_object('source_kind','hub_product','hub_product_id',v_hub::text)
      ),v_master
    );
  exception when others then
    if sqlerrm <> 'Duplicate RUBI Store product association' then raise; end if;
    v_failed := true;
  end;
  if not v_failed then raise exception 'QA failure: duplicate RUBI Store reference was accepted'; end if;

  -- A nonexistent RUBI Store UUID must not be accepted as a valid product.
  v_failed := false;
  begin
    perform public.rubi_manage_video_multicatalog_audited(
      'save',null,
      jsonb_build_object('title','Unknown Hub product QA','status','draft','external_url','https://cdn.example.test/unknown-hub.mp4'),
      jsonb_build_array(jsonb_build_object('source_kind','hub_product','hub_product_id',gen_random_uuid()::text)),v_master
    );
  exception when others then
    if sqlerrm <> 'RUBI Store product does not exist or is inactive' then raise; end if;
    v_failed := true;
  end;
  if not v_failed then raise exception 'QA failure: nonexistent RUBI Store product was accepted'; end if;

  -- Equal UUID values in separate catalogs remain valid because catalog identity is typed.
  if not exists (
    select 1 from public.video_products
    where video_id=v_video_id and source_kind='marketplace_product'
      and product_id=v_hub and hub_product_id is null
  ) or not exists (
    select 1 from public.video_products
    where video_id=v_video_id and source_kind='hub_product'
      and hub_product_id=v_hub and product_id is null
  ) then
    raise exception 'QA failure: equal UUIDs across catalogs were conflated';
  end if;

  -- Inactive RUBI Store products must not be newly associated.
  update public.hub_products set active=false where id=v_hub;
  v_failed := false;
  begin
    perform public.rubi_manage_video_multicatalog_audited(
      'save',null,
      jsonb_build_object('title','Inactive Hub product QA','status','draft','external_url','https://cdn.example.test/inactive-hub.mp4'),
      jsonb_build_array(jsonb_build_object('source_kind','hub_product','hub_product_id',v_hub::text)),v_master
    );
  exception when others then
    if sqlerrm <> 'RUBI Store product does not exist or is inactive' then raise; end if;
    v_failed := true;
  end;
  if not v_failed then raise exception 'QA failure: inactive RUBI Store product was accepted'; end if;
  update public.hub_products set active=true where id=v_hub;

  -- Checkout must be verified and the supplier must remain active.
  update public.hub_products set checkout_verified=false where id=v_hub;
  v_failed := false;
  begin
    perform public.rubi_manage_video_multicatalog_audited(
      'save',null,
      jsonb_build_object('title','Unverified Hub checkout QA','status','draft','external_url','https://cdn.example.test/unverified-hub.mp4'),
      jsonb_build_array(jsonb_build_object('source_kind','hub_product','hub_product_id',v_hub::text)),v_master
    );
  exception when others then
    if sqlerrm <> 'RUBI Store product does not exist or is inactive' then raise; end if;
    v_failed := true;
  end;
  if not v_failed then raise exception 'QA failure: unverified RUBI Store checkout was accepted'; end if;
  update public.hub_products set checkout_verified=true where id=v_hub;

  update public.hub_suppliers set active=false
    where id=(select supplier_id from public.hub_products where id=v_hub);
  v_failed := false;
  begin
    perform public.rubi_manage_video_multicatalog_audited(
      'save',null,
      jsonb_build_object('title','Inactive Hub supplier QA','status','draft','external_url','https://cdn.example.test/inactive-supplier.mp4'),
      jsonb_build_array(jsonb_build_object('source_kind','hub_product','hub_product_id',v_hub::text)),v_master
    );
  exception when others then
    if sqlerrm <> 'RUBI Store product does not exist or is inactive' then raise; end if;
    v_failed := true;
  end;
  if not v_failed then raise exception 'QA failure: inactive RUBI Store supplier was accepted'; end if;
  update public.hub_suppliers set active=true
    where id=(select supplier_id from public.hub_products where id=v_hub);

  -- Inactive Marketplace products must not be newly associated.
  insert into public.products(id,title,current_price,status,slug)
  values(gen_random_uuid(),'RUBI QA inactive video Marketplace product',29.90,'inactive',
    'rubi-qa-video-inactive-'||replace(gen_random_uuid()::text,'-',''))
  returning id into v_marketplace;
  v_failed := false;
  begin
    perform public.rubi_manage_video_multicatalog_audited(
      'save',null,
      jsonb_build_object('title','Inactive product QA','status','draft','external_url','https://cdn.example.test/inactive.mp4'),
      jsonb_build_array(jsonb_build_object('source_kind','marketplace_product','product_id',v_marketplace::text)),v_master
    );
  exception when others then
    if sqlerrm <> 'One or more marketplace products do not exist or are inactive' then raise; end if;
    v_failed := true;
  end;
  if not v_failed then raise exception 'QA failure: inactive Marketplace product was accepted'; end if;

  -- Audit failure must roll back the video row and both associations atomically.
  select count(*) into v_before from public.videos;
  perform set_config('rubi.qa.fail_video_catalog_audit','on',true);
  v_failed := false;
  begin
    perform public.rubi_manage_video_multicatalog_audited(
      'save',null,
      jsonb_build_object('title','Audit rollback video QA','status','draft','external_url','https://cdn.example.test/audit-rollback.mp4'),
      jsonb_build_array(
        jsonb_build_object('source_kind','marketplace_product','product_id',current_setting('rubi.qa.marketplace_product_id')),
        jsonb_build_object('source_kind','hub_product','hub_product_id',v_hub::text)
      ),v_master
    );
  exception when others then
    if sqlerrm <> 'QA forced video catalog audit failure' then raise; end if;
    v_failed := true;
  end;
  if not v_failed then raise exception 'QA failure: forced audit failure did not abort video save'; end if;
  select count(*) into v_count from public.videos;
  if v_count<>v_before then raise exception 'QA failure: video row survived failed audit'; end if;
  if exists(select 1 from public.videos where title='Audit rollback video QA') then
    raise exception 'QA failure: rollback video remained after failed audit';
  end if;

  raise notice 'Video multi-catalog runtime smoke passed: Owner gate, Marketplace + HUB associations, duplicate/type rejection, inactive Marketplace rejection, audit rollback.';
end;
$qa$;

rollback;
