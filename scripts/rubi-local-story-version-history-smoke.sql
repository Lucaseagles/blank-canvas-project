\set ON_ERROR_STOP on
begin;
select set_config('rubi.qa.movement_id', :'movement_id', true);
select set_config('rubi.qa.movement_revision', :'movement_revision', true);
select set_config('rubi.qa.master_id', :'master_id', true);
select set_config('rubi.qa.non_owner_id', :'non_owner_id', true);

create function pg_temp.rubi_qa_fail_movement_version_audit()
returns trigger language plpgsql security definer set search_path='' as $fn$
begin
  if new.action_type='RUBI_MOVEMENT_UPDATED'
     and new.new_value->>'revision'='3' then
    raise exception 'QA forced Story audit failure';
  end if;
  if new.action_type='RUBI_MOVEMENT_RESTORED'
     and current_setting('rubi.qa.fail_restore_audit',true)='on' then
    raise exception 'QA forced Story restore audit failure';
  end if;
  return new;
end;
$fn$;
create trigger rubi_qa_fail_movement_version_audit
  before insert on public.admin_audit_log
  for each row execute function pg_temp.rubi_qa_fail_movement_version_audit();

set local role service_role;
do $qa$
declare
  v_movement_id uuid := current_setting('rubi.qa.movement_id')::uuid;
  v_revision integer := current_setting('rubi.qa.movement_revision')::integer;
  v_master_id uuid := current_setting('rubi.qa.master_id')::uuid;
  v_non_owner_id uuid := current_setting('rubi.qa.non_owner_id')::uuid;
  v_variant_id uuid;
  v_variant_revision integer;
  v_cascade_variant_id uuid;
  v_archive_version_id uuid;
  v_restored_revision integer;
  v_restored_variants integer;
  v_before integer;
  v_after integer;
begin
  if has_table_privilege('anon','public.rubi_movement_versions','SELECT')
     or has_table_privilege('authenticated','public.rubi_movement_versions','SELECT')
     or has_table_privilege('anon','public.rubi_movement_variant_versions','SELECT')
     or has_table_privilege('authenticated','public.rubi_movement_variant_versions','SELECT') then
    raise exception 'QA failure: public browser roles can read private Story history';
  end if;
  if not has_table_privilege('service_role','public.rubi_movement_versions','SELECT')
     or has_table_privilege('service_role','public.rubi_movement_versions','UPDATE')
     or not has_table_privilege('service_role','public.rubi_movement_variant_versions','SELECT')
     or has_table_privilege('service_role','public.rubi_movement_variant_versions','DELETE') then
    raise exception 'QA failure: history server-role grants are not read-only';
  end if;

  if (
    select count(*) from pg_trigger
    where not tgisinternal and tgname in (
      'rubi_movement_variants_require_active_parent',
      'rubi_product_stories_require_active_movement',
      'rubi_movement_distribution_require_active_parent',
      'rubi_team_campaign_assignments_require_active_movement'
    )
  )<>4 then
    raise exception 'QA failure: archived-movement database guards are not all installed';
  end if;

  if not exists (
    select 1 from public.rubi_movement_versions
    where movement_id=v_movement_id and revision=v_revision and operation='insert'
      and snapshot->>'name'='RUBI QA — revisão de evidência'
      and snapshot ? 'truthful_promise' and snapshot ? 'evidence_notes'
  ) then
    raise exception 'QA failure: complete initial movement snapshot missing';
  end if;

  begin
    perform public.rubi_mutate_movement_audited(
      'update',v_movement_id,
      (select product_id from public.rubi_movements where id=v_movement_id),
      v_revision,
      jsonb_build_object(
        'name','Unauthorized Story update','audience','consumer',
        'buyer_persona','x','problem','x','desired_outcome','x',
        'truthful_promise','x','differentiator','x','narrative','x',
        'evidence_notes','x','status','draft'
      ),v_non_owner_id
    );
    raise exception 'QA failure: non-owner movement update unexpectedly succeeded';
  exception when others then
    if sqlerrm='QA failure: non-owner movement update unexpectedly succeeded' then raise; end if;
    if position('Owner role required' in sqlerrm)=0 then raise; end if;
  end;

  perform public.rubi_mutate_movement_audited(
    'update',v_movement_id,
    (select product_id from public.rubi_movements where id=v_movement_id),
    v_revision,
    jsonb_build_object(
      'name','RUBI QA — revisão de evidência atualizada','audience','consumer',
      'buyer_persona','Pessoa adulta avaliando uma oferta sintética em ambiente local de teste.',
      'problem','Precisa entender as características descritas antes de decidir se deseja conhecer a oferta.',
      'desired_outcome','Consultar informações claras e verificáveis sobre o produto.',
      'truthful_promise','A ficha técnica descreve somente características fornecidas pelo fabricante.',
      'differentiator','Registro documental sintético, privado e isolado para testar revisão Master.',
      'narrative','Fixture automatizada para comprovar autorização, controle de versão, trilha auditável e rollback da revisão documental.',
      'evidence_notes','Fixture local; sem dados de consumidores.',
      'status','draft'
    ),v_master_id
  );

  if not exists (
    select 1 from public.rubi_movement_versions
    where movement_id=v_movement_id and revision=v_revision
      and operation='insert' and snapshot->>'name'='RUBI QA — revisão de evidência'
  ) then raise exception 'QA failure: original movement snapshot changed or disappeared'; end if;
  if not exists (
    select 1 from public.rubi_movement_versions
    where movement_id=v_movement_id and revision=v_revision+1
      and operation='update' and snapshot->>'name'='RUBI QA — revisão de evidência atualizada'
  ) then raise exception 'QA failure: updated movement snapshot missing'; end if;

  select count(*) into v_before from public.rubi_movement_versions
    where movement_id=v_movement_id;

  begin
    perform public.rubi_mutate_movement_audited(
      'update',v_movement_id,
      (select product_id from public.rubi_movements where id=v_movement_id),
      v_revision+1,
      jsonb_build_object(
        'name','This update must roll back','audience','consumer',
        'buyer_persona','x','problem','x','desired_outcome','x',
        'truthful_promise','x','differentiator','x','narrative','x',
        'evidence_notes','x','status','draft'
      ),v_master_id
    );
    raise exception 'QA failure: update survived forced audit failure';
  exception when others then
    if sqlerrm='QA failure: update survived forced audit failure' then raise; end if;
    if position('QA forced Story audit failure' in sqlerrm)=0 then raise; end if;
  end;
  select count(*) into v_after from public.rubi_movement_versions
    where movement_id=v_movement_id;
  if v_after<>v_before then raise exception 'QA failure: snapshot remained after audit rollback'; end if;
  if not exists(select 1 from public.rubi_movements
    where id=v_movement_id and revision=v_revision+1
      and name='RUBI QA — revisão de evidência atualizada') then
    raise exception 'QA failure: current movement did not roll back with audit failure';
  end if;

  begin
    update public.rubi_movement_versions set snapshot='{}'::jsonb
      where movement_id=v_movement_id;
    raise exception 'QA failure: movement history update unexpectedly succeeded';
  exception when others then
    if sqlerrm='QA failure: movement history update unexpectedly succeeded' then raise; end if;
    if position('append-only' in sqlerrm)=0 and position('permission denied' in sqlerrm)=0 then raise; end if;
  end;

  begin
    delete from public.rubi_movement_versions where movement_id=v_movement_id;
    raise exception 'QA failure: movement history deletion unexpectedly succeeded';
  exception when others then
    if sqlerrm='QA failure: movement history deletion unexpectedly succeeded' then raise; end if;
    if position('append-only' in sqlerrm)=0 and position('permission denied' in sqlerrm)=0 then raise; end if;
  end;

  begin
    perform public.rubi_mutate_variant_audited(
      'create',null,v_movement_id,null,
      jsonb_build_object(
        'name','RUBI QA Story variant','format','story',
        'creative_hook','Hook sintético de teste','creative_script','Roteiro sintético de teste',
        'page_headline','Título de teste','page_body','Conteúdo de teste',
        'call_to_action','Conhecer','media_notes','Mídia sintética',
        'proof_notes','Sem prova comercial','media_rights_confirmed',false,'status','draft'
      ),v_non_owner_id
    );
    raise exception 'QA failure: non-owner variant create unexpectedly succeeded';
  exception when others then
    if sqlerrm='QA failure: non-owner variant create unexpectedly succeeded' then raise; end if;
    if position('Owner required' in sqlerrm)=0 then raise; end if;
  end;

  select variant_id,new_revision into v_variant_id,v_variant_revision
    from public.rubi_mutate_variant_audited(
      'create',null,v_movement_id,null,
      jsonb_build_object(
        'name','RUBI QA Story variant','format','story',
        'creative_hook','Hook sintético de teste','creative_script','Roteiro sintético de teste',
        'page_headline','Título de teste','page_body','Conteúdo de teste',
        'call_to_action','Conhecer','media_notes','Mídia sintética',
        'proof_notes','Sem prova comercial','media_rights_confirmed',false,'status','draft'
      ),v_master_id
    );

  if not exists (
    select 1 from public.rubi_movement_variant_versions
    where variant_id=v_variant_id and revision=v_variant_revision and operation='insert'
      and snapshot->>'creative_script'='Roteiro sintético de teste'
      and snapshot->>'movement_id'=v_movement_id::text
  ) then raise exception 'QA failure: complete initial variant snapshot missing'; end if;

  perform public.rubi_mutate_variant_audited(
    'update',v_variant_id,v_movement_id,v_variant_revision,
    jsonb_build_object(
      'name','RUBI QA Story variant updated','format','story',
      'creative_hook','Hook atualizado','creative_script','Roteiro atualizado',
      'page_headline','Título atualizado','page_body','Conteúdo atualizado',
      'call_to_action','Conhecer','media_notes','Mídia sintética',
      'proof_notes','Sem prova comercial','media_rights_confirmed',false,'status','draft'
    ),v_master_id
  );

  if not exists (
    select 1 from public.rubi_movement_variant_versions
    where variant_id=v_variant_id and revision=v_variant_revision
      and operation='insert' and snapshot->>'creative_script'='Roteiro sintético de teste'
  ) then raise exception 'QA failure: original variant snapshot changed or disappeared'; end if;
  if not exists (
    select 1 from public.rubi_movement_variant_versions
    where variant_id=v_variant_id and revision=v_variant_revision+1
      and operation='update' and snapshot->>'creative_script'='Roteiro atualizado'
  ) then raise exception 'QA failure: updated variant snapshot missing'; end if;

  perform public.rubi_mutate_variant_audited(
    'delete',v_variant_id,v_movement_id,v_variant_revision+1,'{}'::jsonb,v_master_id
  );
  if not exists (
    select 1 from public.rubi_movement_variant_versions
    where variant_id=v_variant_id and revision=v_variant_revision+1
      and operation='delete' and snapshot->>'name'='RUBI QA Story variant updated'
  ) then raise exception 'QA failure: variant delete snapshot missing'; end if;

  select variant_id into v_cascade_variant_id
    from public.rubi_mutate_variant_audited(
      'create',null,v_movement_id,null,
      jsonb_build_object(
        'name','RUBI QA cascade Story variant','format','story',
        'creative_hook','Hook cascade','creative_script','Roteiro cascade',
        'page_headline','Título cascade','page_body','Conteúdo cascade',
        'call_to_action','Conhecer','media_notes','Mídia sintética',
        'proof_notes','Sem prova comercial','media_rights_confirmed',false,'status','draft'
      ),v_master_id
    );

  perform public.rubi_mutate_movement_audited(
    'archive',v_movement_id,
    (select (snapshot->>'product_id')::uuid from public.rubi_movement_versions
      where movement_id=v_movement_id order by captured_at desc limit 1),v_revision+1,'{}'::jsonb,v_master_id
  );
  select id into v_archive_version_id from public.rubi_movement_versions
    where movement_id=v_movement_id and revision=v_revision+2 and operation='archive'
    order by captured_at desc limit 1;
  if v_archive_version_id is null then raise exception 'QA failure: logical archive snapshot missing'; end if;
  if not exists(select 1 from public.rubi_movements
    where id=v_movement_id and archived_at is not null and revision=v_revision+2) then
    raise exception 'QA failure: movement was physically deleted instead of logically archived';
  end if;
  if not exists(select 1 from public.rubi_movement_variants
    where id=v_cascade_variant_id and movement_id=v_movement_id) then
    raise exception 'QA failure: logical archive removed a linked variant';
  end if;

  begin
    insert into public.rubi_movement_variants(movement_id,name,format)
    values(v_movement_id,'Forbidden archived variant','story');
    raise exception 'QA failure: archived movement accepted a new variant';
  exception when others then
    if sqlerrm='QA failure: archived movement accepted a new variant' then raise; end if;
    if position('Movement not found or archived' in sqlerrm)=0 then raise; end if;
  end;
  if exists(select 1 from public.rubi_movement_variant_versions
    where movement_id=v_movement_id and variant_id=v_cascade_variant_id and operation='delete') then
    raise exception 'QA failure: logical archive emitted a cascading variant deletion';
  end if;

  begin
    perform public.rubi_restore_movement_version(v_movement_id,v_archive_version_id,v_revision+2,v_non_owner_id);
    raise exception 'QA failure: non-owner restore unexpectedly succeeded';
  exception when others then
    if sqlerrm='QA failure: non-owner restore unexpectedly succeeded' then raise; end if;
    if position('Owner role required' in sqlerrm)=0 then raise; end if;
  end;

  perform set_config('rubi.qa.fail_restore_audit','on',true);
  begin
    perform public.rubi_restore_movement_version(v_movement_id,v_archive_version_id,v_revision+2,v_master_id);
    raise exception 'QA failure: restore survived forced audit failure';
  exception when others then
    if sqlerrm='QA failure: restore survived forced audit failure' then raise; end if;
    if position('QA forced Story restore audit failure' in sqlerrm)=0 then raise; end if;
  end;
  perform set_config('rubi.qa.fail_restore_audit','off',true);
  if not exists(select 1 from public.rubi_movements
    where id=v_movement_id and archived_at is not null and revision=v_revision+2) then
    raise exception 'QA failure: failed restore changed archived movement state';
  end if;
  if not exists(select 1 from public.rubi_movement_variants
    where id=v_cascade_variant_id and movement_id=v_movement_id) then
    raise exception 'QA failure: failed restore removed linked variant';
  end if;
  if exists(select 1 from public.rubi_movement_versions
    where movement_id=v_movement_id and operation='restore') then
    raise exception 'QA failure: failed restore left a movement snapshot behind';
  end if;
  if exists(select 1 from public.rubi_movement_variant_versions
    where variant_id=v_cascade_variant_id and operation='update') then
    raise exception 'QA failure: failed restore left a variant snapshot behind';
  end if;

  select revision,restored_variants into v_restored_revision,v_restored_variants
    from public.rubi_restore_movement_version(v_movement_id,v_archive_version_id,v_revision+2,v_master_id);
  if v_restored_revision<>v_revision+3 then
    raise exception 'QA failure: restore did not create a strictly newer movement revision';
  end if;
  if v_restored_variants<>1 then
    raise exception 'QA failure: restore did not recover exactly the variant active at archive time';
  end if;
  if not exists(select 1 from public.rubi_movements
    where id=v_movement_id and archived_at is null and revision=v_restored_revision
      and name='RUBI QA — revisão de evidência atualizada') then
    raise exception 'QA failure: movement snapshot was not restored';
  end if;
  if not exists(select 1 from public.rubi_movement_variants
    where id=v_cascade_variant_id and movement_id=v_movement_id
      and name='RUBI QA cascade Story variant') then
    raise exception 'QA failure: variant snapshot was not restored';
  end if;
  if exists(select 1 from public.rubi_movement_variants where id=v_variant_id) then
    raise exception 'QA failure: variant deleted before archive was incorrectly resurrected';
  end if;
  if not exists(select 1 from public.rubi_movement_versions
    where movement_id=v_movement_id and revision=v_restored_revision and operation='restore') then
    raise exception 'QA failure: restoration did not append a new immutable version';
  end if;

  if not exists (
    select 1 from public.rubi_movement_variant_versions
    where movement_id=v_movement_id and variant_id=v_variant_id and operation='delete'
  ) then raise exception 'QA failure: explicit variant deletion history was not retained'; end if;

  select count(*) into v_after from public.rubi_movement_versions
    where movement_id=v_movement_id;
  if v_after<=v_before then raise exception 'QA failure: archive/restore snapshots were not appended'; end if;

  raise notice 'PASS: logical archive preserves variants; Owner restore creates a new revision and restores only variants active at the selected snapshot; non-owner denied; history append-only.';
end;
$qa$;
reset role;
drop trigger rubi_qa_fail_movement_version_audit on public.admin_audit_log;
rollback;
