-- Disposable PostgreSQL 17.6 fixture for the limited admin role migrations.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
grant usage on schema public, auth to service_role;

create type public.app_role as enum ('owner','admin','seller','partner');
create table auth.users (id uuid primary key);
create table public.rubi_primary_master (
  singleton integer primary key check (singleton = 1),
  user_id uuid not null unique
);
create table public.user_roles (
  user_id uuid not null,
  role public.app_role not null,
  primary key (user_id, role)
);
create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid,
  actor_email text,
  action_type text not null,
  entity_type text not null,
  entity_id uuid,
  previous_value jsonb not null default '{}'::jsonb,
  new_value jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

insert into auth.users(id) values
  ('11111111-1111-4111-8111-111111111111'),
  ('22222222-2222-4222-8222-222222222222');
insert into public.rubi_primary_master(singleton,user_id)
values (1,'11111111-1111-4111-8111-111111111111');
insert into public.user_roles(user_id,role)
values ('11111111-1111-4111-8111-111111111111','owner');

grant all privileges on auth.users to service_role;
grant all privileges on public.rubi_primary_master, public.user_roles, public.admin_audit_log to service_role;
