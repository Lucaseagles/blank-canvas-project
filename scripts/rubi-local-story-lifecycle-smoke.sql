\set ON_ERROR_STOP on
begin;
select set_config('rubi.qa.story_id', :'story_id', true);
select set_config('rubi.qa.product_id', :'product_id', true);
select set_config('rubi.qa.master_id', :'master_id', true);

create function pg_temp.rubi_qa_fail_story_approval_audit()
returns trigger language plpgsql set search_path='' as $fn$
begin
  if new.entity_type='rubi_product_story'
     and new.entity_id=current_setting('rubi.qa.story_id',true)
     and new.action_type='RUBI_STORY_APPROVED'
     and current_setting('rubi.qa.fail_story_approval_audit',true)='on' then
    raise exception 'QA forced Story approval audit failure';
  end if;
  return new;
end;
$fn$;
create trigger rubi_qa_fail_story_approval_audit
  before insert on public.admin_audit_log
  for each row execute function pg_temp.rubi_qa_fail_story_approval_audit();

set local role service_role;
do $qa$
declare
  v_story_id uuid := current_setting('rubi.qa.story_id')::uuid;
  v_product_id uuid := current_setting('rubi.qa.product_id')::uuid;
  v_master_id uuid := current_setting('rubi.qa.master_id')::uuid;
  v_story public.rubi_product_stories%rowtype;
  v_movement public.rubi_movements%rowtype;
  v_saved_id uuid;
  v_new_revision integer;
  v_audit_before integer;
  v_audit_after integer;
  v_failed boolean := false;
begin
  select * into v_story from public.rubi_product_stories
    where id=v_story_id and product_id=v_product_id for update;
  if not found or v_story.status<>'draft' or v_story.revision<>1 then
    raise exception 'QA failure: eligible fixture must start as a persisted Story draft at revision 1';
  end if;
  select * into v_movement from public.rubi_movements
    where id=v_story.movement_id and product_id=v_product_id and archived_at is null;
  if not found or v_movement.status<>'review' or v_movement.audience<>'consumer' then
    raise exception 'QA failure: Story must reference a reviewed consumer movement';
  end if;

  perform public.rubi_set_story_approval_audited(
    v_story_id,v_product_id,v_story.revision,true,v_master_id
  );
  select * into v_story from public.rubi_product_stories where id=v_story_id;
  if v_story.status<>'approved'
     or v_story.approved_movement_revision is distinct from v_movement.revision
     or v_story.revision<>2 then
    raise exception 'QA failure: approval did not pin the current movement revision';
  end if;
  if not exists(select 1 from public.admin_audit_log
    where entity_type='rubi_product_story' and entity_id=v_story_id::text
      and action_type='RUBI_STORY_APPROVED'
      and new_value->>'approved_movement_revision'=v_movement.revision::text) then
    raise exception 'QA failure: approval audit event or revision pin missing';
  end if;

  perform public.rubi_set_story_approval_audited(
    v_story_id,v_product_id,v_story.revision,false,v_master_id
  );
  select * into v_story from public.rubi_product_stories where id=v_story_id;
  if v_story.status<>'draft' or v_story.approved_movement_revision is not null
     or v_story.revision<>3 then
    raise exception 'QA failure: revocation did not clear approval and advance revision';
  end if;
  if not exists(select 1 from public.admin_audit_log
    where entity_type='rubi_product_story' and entity_id=v_story_id::text
      and action_type='RUBI_STORY_REVOKED'
      and new_value->>'approved_movement_revision' is null) then
    raise exception 'QA failure: revocation audit event missing';
  end if;

  select saved_id,new_revision into v_saved_id,v_new_revision
  from public.rubi_save_story_draft_audited(
    v_master_id,v_story_id,v_story.revision,v_product_id,v_story.movement_id,
    v_story.title,v_story.description,v_story.video_url,v_story.poster_url,
    v_story.evidence_notes,v_story.rights_confirmed,v_story.position
  );
  select * into v_story from public.rubi_product_stories where id=v_story_id;
  if v_saved_id<>v_story_id or v_story.status<>'draft'
     or v_story.approved_movement_revision is not null
     or v_story.revision<>v_new_revision or v_new_revision<>4 then
    raise exception 'QA failure: Story edit did not preserve draft state and clear approval pin';
  end if;
  if not exists(select 1 from public.admin_audit_log
    where entity_type='rubi_product_story' and entity_id=v_story_id::text
      and action_type='RUBI_STORY_DRAFT_UPDATED'
      and new_value->>'revision'=v_new_revision::text) then
    raise exception 'QA failure: Story draft update audit event missing';
  end if;

  select count(*) into v_audit_before from public.admin_audit_log
    where entity_type='rubi_product_story' and entity_id=v_story_id::text;
  perform set_config('rubi.qa.fail_story_approval_audit','on',true);
  begin
    perform public.rubi_set_story_approval_audited(
      v_story_id,v_product_id,v_story.revision,true,v_master_id
    );
    raise exception 'QA failure: approval unexpectedly survived forced audit failure';
  exception when others then
    if sqlerrm='QA failure: approval unexpectedly survived forced audit failure' then raise; end if;
    if position('QA forced Story approval audit failure' in sqlerrm)=0 then raise; end if;
    v_failed:=true;
  end;
  perform set_config('rubi.qa.fail_story_approval_audit','off',true);
  if not v_failed then raise exception 'QA failure: forced audit failure was not observed'; end if;

  select * into v_story from public.rubi_product_stories where id=v_story_id;
  select count(*) into v_audit_after from public.admin_audit_log
    where entity_type='rubi_product_story' and entity_id=v_story_id::text;
  if v_story.status<>'draft' or v_story.approved_movement_revision is not null
     or v_story.revision<>v_new_revision or v_audit_after<>v_audit_before then
    raise exception 'QA failure: failed approval left a Story mutation or audit row behind';
  end if;

  raise notice 'PASS: Story approval pins movement revision; revocation and edit clear approval; audit events persist; forced audit failure rolls back state and audit together.';
end;
$qa$;

-- Run expiry revision/audit checks only after the original lifecycle smoke has
-- asserted its initial revision-1 fixture, approval, revocation and edit sequence.
do $expiry$
declare
  v_story_id uuid := current_setting('rubi.qa.story_id')::uuid;
  v_product_id uuid := current_setting('rubi.qa.product_id')::uuid;
  v_master_id uuid := current_setting('rubi.qa.master_id')::uuid;
  v_story public.rubi_product_stories%rowtype;
  v_next_revision integer;
  v_audit_before integer;
  v_audit_after integer;
  v_expected_expiry timestamptz := clock_timestamp() + interval '1 hour';
  v_failed boolean := false;
begin
  select * into v_story from public.rubi_product_stories
    where id=v_story_id and product_id=v_product_id for update;
  if not found or v_story.status<>'draft' or v_story.revision<>4 then
    raise exception 'QA failure: expiry smoke must start after lifecycle assertions at revision 4';
  end if;
  select count(*) into v_audit_before from public.admin_audit_log
    where entity_type='rubi_product_story' and entity_id=v_story_id::text
      and action_type in ('RUBI_STORY_EXPIRY_SET','RUBI_STORY_EXPIRY_CLEARED');
  select new_revision into v_next_revision
    from public.rubi_set_story_expiry_audited(
      v_story_id,v_product_id,v_story.revision,v_expected_expiry,v_master_id
    );
  if v_next_revision<>v_story.revision+1 then
    raise exception 'QA failure: valid expiry did not advance revision exactly once';
  end if;
  begin
    perform public.rubi_set_story_expiry_audited(
      v_story_id,v_product_id,v_story.revision,
      clock_timestamp()+interval '2 hours',v_master_id
    );
    raise exception 'QA failure: stale expiry revision unexpectedly succeeded';
  exception when others then
    if sqlerrm='QA failure: stale expiry revision unexpectedly succeeded' then raise; end if;
    if position('Story changed; reload before changing expiry' in sqlerrm)=0 then raise; end if;
    v_failed:=true;
  end;
  if not v_failed then raise exception 'QA failure: stale expiry revision was not rejected'; end if;
  select * into v_story from public.rubi_product_stories where id=v_story_id;
  select count(*) into v_audit_after from public.admin_audit_log
    where entity_type='rubi_product_story' and entity_id=v_story_id::text
      and action_type in ('RUBI_STORY_EXPIRY_SET','RUBI_STORY_EXPIRY_CLEARED');
  if v_story.revision<>v_next_revision or v_story.expires_at is distinct from v_expected_expiry
     or v_audit_after<>v_audit_before+1 then
    raise exception 'QA failure: stale expiry attempt changed Story state or created an audit event';
  end if;
  raise notice 'PASS: Story expiry accepts current revision, increments once, audits once and rejects stale revision without mutation or extra audit.';
end;
$expiry$;
reset role;
drop trigger rubi_qa_fail_story_approval_audit on public.admin_audit_log;
rollback;
