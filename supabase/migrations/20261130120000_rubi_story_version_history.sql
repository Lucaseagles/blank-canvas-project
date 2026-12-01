-- Sprint 375: immutable full-row history for private Story movements and variants.
-- History is deliberately independent of current-row foreign keys so cascaded deletes
-- cannot erase the evidence needed for a future restore workflow.

create table if not exists public.rubi_movement_versions (
  id uuid primary key default gen_random_uuid(),
  movement_id uuid not null,
  revision integer not null check (revision > 0),
  operation text not null check (operation in ('insert','update','delete')),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  actor_user_id uuid,
  captured_at timestamptz not null default now()
);

create index if not exists rubi_movement_versions_entity_idx
  on public.rubi_movement_versions (movement_id, revision desc, captured_at desc);

create table if not exists public.rubi_movement_variant_versions (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null,
  movement_id uuid not null,
  revision integer not null check (revision > 0),
  operation text not null check (operation in ('insert','update','delete')),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  actor_user_id uuid,
  captured_at timestamptz not null default now()
);

create index if not exists rubi_movement_variant_versions_entity_idx
  on public.rubi_movement_variant_versions (variant_id, revision desc, captured_at desc);
create index if not exists rubi_movement_variant_versions_parent_idx
  on public.rubi_movement_variant_versions (movement_id, captured_at desc);

alter table public.rubi_movement_versions enable row level security;
alter table public.rubi_movement_variant_versions enable row level security;
revoke all on public.rubi_movement_versions, public.rubi_movement_variant_versions
  from public, anon, authenticated, service_role;
grant select on public.rubi_movement_versions, public.rubi_movement_variant_versions
  to service_role;

create or replace function public.rubi_reject_story_version_mutation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  raise exception 'Story version history is append-only';
  return null;
end;
$$;

drop trigger if exists rubi_movement_versions_append_only
  on public.rubi_movement_versions;
create trigger rubi_movement_versions_append_only
  before update or delete on public.rubi_movement_versions
  for each row execute function public.rubi_reject_story_version_mutation();

drop trigger if exists rubi_movement_variant_versions_append_only
  on public.rubi_movement_variant_versions;
create trigger rubi_movement_variant_versions_append_only
  before update or delete on public.rubi_movement_variant_versions
  for each row execute function public.rubi_reject_story_version_mutation();

create or replace function public.rubi_capture_movement_version()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  row_data jsonb;
  actor_text text;
begin
  if tg_op = 'DELETE' then
    row_data := to_jsonb(old);
  else
    row_data := to_jsonb(new);
  end if;

  actor_text := nullif(current_setting('request.jwt.claim.sub', true), '');
  insert into public.rubi_movement_versions (
    movement_id, revision, operation, snapshot, actor_user_id
  ) values (
    (row_data->>'id')::uuid,
    (row_data->>'revision')::integer,
    lower(tg_op),
    row_data,
    case when actor_text is null then null else actor_text::uuid end
  );
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create or replace function public.rubi_capture_movement_variant_version()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  row_data jsonb;
  actor_text text;
begin
  if tg_op = 'DELETE' then
    row_data := to_jsonb(old);
  else
    row_data := to_jsonb(new);
  end if;

  actor_text := nullif(current_setting('request.jwt.claim.sub', true), '');
  insert into public.rubi_movement_variant_versions (
    variant_id, movement_id, revision, operation, snapshot, actor_user_id
  ) values (
    (row_data->>'id')::uuid,
    (row_data->>'movement_id')::uuid,
    (row_data->>'revision')::integer,
    lower(tg_op),
    row_data,
    case when actor_text is null then null else actor_text::uuid end
  );
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

drop trigger if exists rubi_movements_capture_version
  on public.rubi_movements;
create trigger rubi_movements_capture_version
  after insert or update or delete on public.rubi_movements
  for each row execute function public.rubi_capture_movement_version();

drop trigger if exists rubi_movement_variants_capture_version
  on public.rubi_movement_variants;
create trigger rubi_movement_variants_capture_version
  after insert or update or delete on public.rubi_movement_variants
  for each row execute function public.rubi_capture_movement_variant_version();

revoke all on function public.rubi_reject_story_version_mutation()
  from public, anon, authenticated;
revoke all on function public.rubi_capture_movement_version()
  from public, anon, authenticated;
revoke all on function public.rubi_capture_movement_variant_version()
  from public, anon, authenticated;

comment on table public.rubi_movement_versions is
  'Append-only complete row snapshots for private RUBI Story movements. Independent of current-row FKs so delete/cascade cannot erase history.';
comment on table public.rubi_movement_variant_versions is
  'Append-only complete row snapshots for private RUBI Story variants, retaining their original movement UUID even after cascaded deletion.';
