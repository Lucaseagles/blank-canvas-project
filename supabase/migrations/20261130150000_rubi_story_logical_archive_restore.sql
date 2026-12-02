-- Sprint 376: logical archive and audited restoration as a new revision.
alter table public.rubi_movements
  add column if not exists archived_at timestamptz;

-- Preserve real event ordering inside one transaction: now() is transaction-stable
-- and would give movement/variant snapshots identical timestamps.
alter table public.rubi_movement_versions
  alter column captured_at set default clock_timestamp();
alter table public.rubi_movement_variant_versions
  alter column captured_at set default clock_timestamp();

create index if not exists rubi_movements_active_product_idx
  on public.rubi_movements(product_id,updated_at desc)
  where archived_at is null;
create index if not exists rubi_movements_archived_product_idx
  on public.rubi_movements(product_id,archived_at desc)
  where archived_at is not null;

alter table public.rubi_movement_versions
  drop constraint if exists rubi_movement_versions_operation_check;
alter table public.rubi_movement_versions
  add constraint rubi_movement_versions_operation_check
  check(operation in ('insert','update','archive','restore','delete'));

create or replace function public.rubi_capture_movement_version()
returns trigger language plpgsql security definer set search_path=''
as $$
declare
  row_data jsonb;
  actor_text text;
  operation_name text;
begin
  if tg_op='DELETE' then
    row_data:=to_jsonb(old);
    operation_name:='delete';
  elsif tg_op='UPDATE' then
    row_data:=to_jsonb(new);
    if old.archived_at is null and new.archived_at is not null then
      operation_name:='archive';
    elsif old.archived_at is not null and new.archived_at is null then
      operation_name:='restore';
    else
      operation_name:='update';
    end if;
  else
    row_data:=to_jsonb(new);
    operation_name:='insert';
  end if;
  actor_text:=nullif(current_setting('request.jwt.claim.sub',true),'');
  insert into public.rubi_movement_versions(
    movement_id,revision,operation,snapshot,actor_user_id
  ) values(
    (row_data->>'id')::uuid,(row_data->>'revision')::integer,
    operation_name,row_data,
    case when actor_text is null then null else actor_text::uuid end
  );
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;

create or replace function public.rubi_mutate_movement_audited(
 p_action text,p_id uuid,p_product_id uuid,p_expected_revision integer,
 p_values jsonb,p_actor uuid
)
returns table(id uuid,revision integer)
language plpgsql security invoker set search_path=''
as $$
declare
 old_row public.rubi_movements%rowtype;
 current_id uuid;
 current_revision integer;
 next_status text;
begin
 if p_actor is null or not exists(select 1 from public.user_roles
   where user_id=p_actor and role='owner') then
  raise exception 'Owner role required';
 end if;
 if p_action not in ('create','update','archive') then
  raise exception 'Unsupported movement operation';
 end if;
 if p_action='create' then
  if p_id is not null then raise exception 'Creation ID must be empty'; end if;
  if not exists(select 1 from public.hub_products hp where hp.id=p_product_id) then
   raise exception 'Product not found';
  end if;
  next_status:=p_values->>'status';
  if next_status not in ('draft','review') then raise exception 'Invalid movement status'; end if;
  insert into public.rubi_movements(
   product_id,name,audience,buyer_persona,problem,desired_outcome,
   truthful_promise,differentiator,narrative,evidence_notes,status
  ) values(
   p_product_id,p_values->>'name',p_values->>'audience',
   p_values->>'buyer_persona',p_values->>'problem',
   p_values->>'desired_outcome',p_values->>'truthful_promise',
   p_values->>'differentiator',p_values->>'narrative',
   p_values->>'evidence_notes',next_status
  ) returning rubi_movements.id,rubi_movements.revision into current_id,current_revision;
  insert into public.admin_audit_log(
   actor_user_id,actor_email,action_type,entity_type,entity_id,previous_value,new_value
  ) values(p_actor,null,'RUBI_MOVEMENT_CREATED','rubi_movement',current_id,'{}'::jsonb,
   jsonb_build_object('revision',current_revision,'status',next_status,'product_id',p_product_id));
 elsif p_action='update' then
  select * into old_row from public.rubi_movements
   where rubi_movements.id=p_id and product_id=p_product_id and archived_at is null for update;
  if not found or old_row.revision is distinct from p_expected_revision then
   raise exception 'Movement changed or archived; reload before update';
  end if;
  next_status:=p_values->>'status';
  if next_status not in ('draft','review') then raise exception 'Invalid movement status'; end if;
  update public.rubi_movements set
   name=p_values->>'name',audience=p_values->>'audience',
   buyer_persona=p_values->>'buyer_persona',problem=p_values->>'problem',
   desired_outcome=p_values->>'desired_outcome',truthful_promise=p_values->>'truthful_promise',
   differentiator=p_values->>'differentiator',narrative=p_values->>'narrative',
   evidence_notes=p_values->>'evidence_notes',status=next_status,
   revision=old_row.revision+1,updated_at=now()
  where rubi_movements.id=old_row.id;
  current_id:=old_row.id;
  current_revision:=old_row.revision+1;
  insert into public.admin_audit_log(
   actor_user_id,actor_email,action_type,entity_type,entity_id,previous_value,new_value
  ) values(p_actor,null,'RUBI_MOVEMENT_UPDATED','rubi_movement',current_id,
   jsonb_build_object('revision',old_row.revision,'status',old_row.status),
   jsonb_build_object('revision',current_revision,'status',next_status,'product_id',p_product_id));
 else
  select * into old_row from public.rubi_movements
   where rubi_movements.id=p_id and product_id=p_product_id and archived_at is null for update;
  if not found or old_row.revision is distinct from p_expected_revision then
   raise exception 'Movement changed or already archived; reload before archive';
  end if;
  update public.rubi_movements
    set archived_at=now(),revision=old_row.revision+1,updated_at=now()
    where rubi_movements.id=old_row.id;
  current_id:=old_row.id;
  current_revision:=old_row.revision+1;
  insert into public.admin_audit_log(
   actor_user_id,actor_email,action_type,entity_type,entity_id,previous_value,new_value
  ) values(p_actor,null,'RUBI_MOVEMENT_ARCHIVED','rubi_movement',current_id,
   jsonb_build_object('revision',old_row.revision,'status',old_row.status,'product_id',p_product_id),
   jsonb_build_object('archived',true,'revision',current_revision));
 end if;
 return query select current_id,current_revision;
end;
$$;

create or replace function public.rubi_mutate_variant_audited(
 p_action text,p_id uuid,p_movement_id uuid,p_expected_revision integer,
 p_values jsonb,p_actor uuid
)
returns table(variant_id uuid,new_revision integer)
language plpgsql security invoker set search_path=''
as $$
declare
 current_variant public.rubi_movement_variants%rowtype;
 current_movement public.rubi_movements%rowtype;
 saved_id uuid;
 saved_revision integer;
 new_state text;
begin
 if p_actor is null or not exists(
  select 1 from public.user_roles r where r.user_id=p_actor and r.role='owner'
 ) then raise exception 'Owner required'; end if;
 if p_action not in ('create','update','delete') then
  raise exception 'Unsupported variant operation'; end if;
 select m.* into current_movement from public.rubi_movements m
  where m.id=p_movement_id and m.archived_at is null for share;
 if not found then raise exception 'Movement not found or archived'; end if;
 if p_action<>'delete' then
  new_state:=p_values->>'status';
  if new_state not in ('draft','review') then raise exception 'Invalid variant status'; end if;
  if new_state='review' and current_movement.status<>'review' then
   raise exception 'Movement must be reviewed'; end if;
  if new_state='review' and coalesce((p_values->>'media_rights_confirmed')::boolean,false) is not true then
   raise exception 'Media rights must be confirmed'; end if;
 end if;
 if p_action='create' then
  if p_id is not null then raise exception 'Creation identifier must be empty'; end if;
  insert into public.rubi_movement_variants(
   movement_id,name,format,creative_hook,creative_script,page_headline,page_body,
   call_to_action,media_notes,proof_notes,media_rights_confirmed,status
  ) values(
   p_movement_id,p_values->>'name',p_values->>'format',p_values->>'creative_hook',
   p_values->>'creative_script',p_values->>'page_headline',p_values->>'page_body',
   p_values->>'call_to_action',p_values->>'media_notes',p_values->>'proof_notes',
   coalesce((p_values->>'media_rights_confirmed')::boolean,false),new_state
  ) returning id,revision into saved_id,saved_revision;
 elsif p_action='update' then
  select v.* into current_variant from public.rubi_movement_variants v
   where v.id=p_id and v.movement_id=p_movement_id for update;
  if not found or current_variant.revision is distinct from p_expected_revision then
   raise exception 'Variant changed; reload before editing'; end if;
  update public.rubi_movement_variants v set
   name=p_values->>'name',format=p_values->>'format',
   creative_hook=p_values->>'creative_hook',creative_script=p_values->>'creative_script',
   page_headline=p_values->>'page_headline',page_body=p_values->>'page_body',
   call_to_action=p_values->>'call_to_action',media_notes=p_values->>'media_notes',
   proof_notes=p_values->>'proof_notes',
   media_rights_confirmed=coalesce((p_values->>'media_rights_confirmed')::boolean,false),
   status=new_state,revision=current_variant.revision+1,updated_at=now()
   where v.id=p_id and v.movement_id=p_movement_id;
  saved_id:=current_variant.id;
  saved_revision:=current_variant.revision+1;
 else
  select v.* into current_variant from public.rubi_movement_variants v
   where v.id=p_id and v.movement_id=p_movement_id for update;
  if not found or current_variant.revision is distinct from p_expected_revision then
   raise exception 'Variant changed; reload before deletion'; end if;
  delete from public.rubi_movement_variants v where v.id=p_id;
  saved_id:=current_variant.id;
  saved_revision:=current_variant.revision;
 end if;
 insert into public.admin_audit_log(
  actor_user_id,actor_email,action_type,entity_type,entity_id,previous_value,new_value
 ) values(
  p_actor,null,
  case p_action when 'create' then 'RUBI_VARIANT_CREATED'
   when 'update' then 'RUBI_VARIANT_UPDATED' else 'RUBI_VARIANT_DELETED' end,
  'rubi_movement_variant',saved_id,
  case when p_action='create' then '{}'::jsonb else
   jsonb_build_object('revision',current_variant.revision,'status',current_variant.status)
  end,
  case when p_action='delete' then jsonb_build_object('deleted',true) else
   jsonb_build_object('revision',saved_revision,'status',new_state,'movement_id',p_movement_id)
  end
 );
 return query select saved_id,saved_revision;
end;
$$;

create or replace function public.rubi_restore_movement_version(
 p_movement_id uuid,p_version_id uuid,p_expected_revision integer,p_actor uuid
)
returns table(id uuid,revision integer,restored_variants integer)
language plpgsql security invoker set search_path=''
as $$
declare
 v_snapshot jsonb;
 v_captured_at timestamptz;
 v_current public.rubi_movements%rowtype;
 v_revision integer;
 v_variant record;
 v_variant_revision integer;
 v_restored integer:=0;
begin
 if p_actor is null or not exists(select 1 from public.user_roles
   where user_id=p_actor and role='owner') then
  raise exception 'Owner role required';
 end if;
 select mv.snapshot,mv.captured_at into v_snapshot,v_captured_at
  from public.rubi_movement_versions as mv
  where mv.id=p_version_id and mv.movement_id=p_movement_id
    and mv.operation in ('insert','update','archive','restore');
 if not found then raise exception 'Selected movement version not found'; end if;
 if not exists(select 1 from public.hub_products as hp where hp.id=(v_snapshot->>'product_id')::uuid) then
  raise exception 'Original product no longer exists';
 end if;
 select * into v_current from public.rubi_movements as rm where rm.id=p_movement_id for update;
 if found and v_current.archived_at is null then
  raise exception 'Movement is already active';
 end if;
 select greatest(coalesce(max(mvh.revision),0),(v_snapshot->>'revision')::integer)+1
  into v_revision from public.rubi_movement_versions as mvh where mvh.movement_id=p_movement_id;
 if v_current.id is null then
  insert into public.rubi_movements(
   id,product_id,name,audience,buyer_persona,problem,desired_outcome,
   truthful_promise,differentiator,narrative,evidence_notes,status,revision
  ) values(
   p_movement_id,(v_snapshot->>'product_id')::uuid,v_snapshot->>'name',
   v_snapshot->>'audience',coalesce(v_snapshot->>'buyer_persona',''),
   coalesce(v_snapshot->>'problem',''),coalesce(v_snapshot->>'desired_outcome',''),
   coalesce(v_snapshot->>'truthful_promise',''),coalesce(v_snapshot->>'differentiator',''),
   coalesce(v_snapshot->>'narrative',''),coalesce(v_snapshot->>'evidence_notes',''),
   v_snapshot->>'status',v_revision
  );
 else
  if v_current.revision is distinct from p_expected_revision then
   raise exception 'Movement changed; reload before restore';
  end if;
  update public.rubi_movements as rm set
   product_id=(v_snapshot->>'product_id')::uuid,name=v_snapshot->>'name',
   audience=v_snapshot->>'audience',buyer_persona=coalesce(v_snapshot->>'buyer_persona',''),
   problem=coalesce(v_snapshot->>'problem',''),desired_outcome=coalesce(v_snapshot->>'desired_outcome',''),
   truthful_promise=coalesce(v_snapshot->>'truthful_promise',''),
   differentiator=coalesce(v_snapshot->>'differentiator',''),
   narrative=coalesce(v_snapshot->>'narrative',''),evidence_notes=coalesce(v_snapshot->>'evidence_notes',''),
   status=v_snapshot->>'status',revision=v_revision,archived_at=null,updated_at=now()
   where rm.id=p_movement_id;
 end if;

 for v_variant in
  select distinct on (vv.variant_id) vv.variant_id,vv.snapshot,vv.operation
   from public.rubi_movement_variant_versions as vv
   where vv.movement_id=p_movement_id and vv.captured_at<=v_captured_at
   order by vv.variant_id,vv.captured_at desc,vv.id desc
 loop
  if v_variant.operation='delete' then continue; end if;
  select greatest(coalesce(max(vvh.revision),0),(v_variant.snapshot->>'revision')::integer)+1
   into v_variant_revision from public.rubi_movement_variant_versions as vvh
   where vvh.variant_id=v_variant.variant_id;
  insert into public.rubi_movement_variants(
   id,movement_id,name,format,creative_hook,creative_script,page_headline,page_body,
   call_to_action,media_notes,proof_notes,media_rights_confirmed,status,revision
  ) values(
   v_variant.variant_id,p_movement_id,v_variant.snapshot->>'name',v_variant.snapshot->>'format',
   coalesce(v_variant.snapshot->>'creative_hook',''),coalesce(v_variant.snapshot->>'creative_script',''),
   coalesce(v_variant.snapshot->>'page_headline',''),coalesce(v_variant.snapshot->>'page_body',''),
   coalesce(v_variant.snapshot->>'call_to_action',''),coalesce(v_variant.snapshot->>'media_notes',''),
   coalesce(v_variant.snapshot->>'proof_notes',''),
   coalesce((v_variant.snapshot->>'media_rights_confirmed')::boolean,false),
   v_variant.snapshot->>'status',v_variant_revision
  ) on conflict on constraint rubi_movement_variants_pkey do update set
   movement_id=excluded.movement_id,name=excluded.name,format=excluded.format,
   creative_hook=excluded.creative_hook,creative_script=excluded.creative_script,
   page_headline=excluded.page_headline,page_body=excluded.page_body,
   call_to_action=excluded.call_to_action,media_notes=excluded.media_notes,
   proof_notes=excluded.proof_notes,media_rights_confirmed=excluded.media_rights_confirmed,
   status=excluded.status,revision=excluded.revision,updated_at=now();
  v_restored:=v_restored+1;
 end loop;

 insert into public.admin_audit_log(
  actor_user_id,actor_email,action_type,entity_type,entity_id,previous_value,new_value
 ) values(p_actor,null,'RUBI_MOVEMENT_RESTORED','rubi_movement',p_movement_id,
  jsonb_build_object('archived',v_current.archived_at is not null,'revision',v_current.revision),
  jsonb_build_object('revision',v_revision,'source_version_id',p_version_id,'restored_variants',v_restored));
 return query select p_movement_id,v_revision,v_restored;
end;
$$;

revoke all on function public.rubi_restore_movement_version(uuid,uuid,integer,uuid)
 from public,anon,authenticated;
grant execute on function public.rubi_restore_movement_version(uuid,uuid,integer,uuid)
 to service_role;

comment on column public.rubi_movements.archived_at is
 'Owner-only logical archive timestamp; archived movement and variants remain stored and restorable.';


-- Database-level fail-closed guards: server preflights are not the concurrency boundary.
create or replace function public.rubi_guard_active_movement_variant()
returns trigger language plpgsql security invoker set search_path=''
as $$
declare parent_archived_at timestamptz;
begin
 select archived_at into parent_archived_at
  from public.rubi_movements where id=new.movement_id for share;
 if not found or parent_archived_at is not null then
  raise exception 'Movement not found or archived';
 end if;
 return new;
end;
$$;
drop trigger if exists rubi_movement_variants_require_active_parent
 on public.rubi_movement_variants;
create trigger rubi_movement_variants_require_active_parent
 before insert or update on public.rubi_movement_variants
 for each row execute function public.rubi_guard_active_movement_variant();

create or replace function public.rubi_guard_active_movement_story_approval()
returns trigger language plpgsql security invoker set search_path=''
as $$
declare parent_archived_at timestamptz;
begin
 if new.status='approved' and new.movement_id is not null then
  select archived_at into parent_archived_at
   from public.rubi_movements where id=new.movement_id for share;
  if not found or parent_archived_at is not null then
   raise exception 'An active movement is required to approve a Story';
  end if;
 end if;
 return new;
end;
$$;
drop trigger if exists rubi_product_stories_require_active_movement
 on public.rubi_product_stories;
create trigger rubi_product_stories_require_active_movement
 before insert or update on public.rubi_product_stories
 for each row execute function public.rubi_guard_active_movement_story_approval();

create or replace function public.rubi_guard_active_movement_page_publication()
returns trigger language plpgsql security invoker set search_path=''
as $$
declare parent_archived_at timestamptz;
begin
 if new.page_published_at is not null then
  select m.archived_at into parent_archived_at
   from public.rubi_movement_variants v
   join public.rubi_movements m on m.id=v.movement_id
   where v.id=new.variant_id
   for share of m;
  if not found or parent_archived_at is not null then
   raise exception 'An active movement is required to publish its page';
  end if;
 end if;
 return new;
end;
$$;
drop trigger if exists rubi_movement_distribution_require_active_parent
 on public.rubi_movement_distribution;
create trigger rubi_movement_distribution_require_active_parent
 before insert or update on public.rubi_movement_distribution
 for each row execute function public.rubi_guard_active_movement_page_publication();

create or replace function public.rubi_guard_active_movement_team_assignment()
returns trigger language plpgsql security invoker set search_path=''
as $$
declare parent_archived_at timestamptz;
begin
 if tg_op='INSERT' or new.status='ready' then
  select archived_at into parent_archived_at
   from public.rubi_movements where id=new.movement_id for share;
  if not found or parent_archived_at is not null then
   raise exception 'An active movement is required for creator-team assignments';
  end if;
 end if;
 return new;
end;
$$;
drop trigger if exists rubi_team_campaign_assignments_require_active_movement
 on public.rubi_creator_team_campaign_assignments;
create trigger rubi_team_campaign_assignments_require_active_movement
 before insert or update on public.rubi_creator_team_campaign_assignments
 for each row execute function public.rubi_guard_active_movement_team_assignment();

revoke all on function public.rubi_guard_active_movement_variant()
 from public,anon,authenticated;
revoke all on function public.rubi_guard_active_movement_story_approval()
 from public,anon,authenticated;
revoke all on function public.rubi_guard_active_movement_page_publication()
 from public,anon,authenticated;
revoke all on function public.rubi_guard_active_movement_team_assignment()
 from public,anon,authenticated;
