-- Minimal, disposable Supabase-compatible PostgreSQL 17 bootstrap.
-- This file is used only by the GitHub Actions postgres:17 service container.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;

create schema auth;
create table auth.users(id uuid primary key);
create or replace function auth.uid()
returns uuid language sql stable
as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;

create type public.app_role as enum ('owner','user');
create table public.user_roles(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 role public.app_role not null,
 unique(user_id,role)
);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path=public
as $$
 select exists(select 1 from public.user_roles where user_id=_user_id and role=_role)
$$;
create table public.hub_products(id uuid primary key);
create table public.products(id uuid primary key);
create table public.admin_audit_log(
 id uuid primary key default gen_random_uuid(),
 actor_user_id uuid not null references auth.users(id) on delete restrict,
 actor_email text,
 action_type text not null,
 entity_type text not null,
 entity_id uuid,
 previous_value jsonb,
 new_value jsonb,
 created_at timestamptz not null default now()
);
create table public.feature_flags(
 id uuid primary key default gen_random_uuid(),
 key text not null unique,
 is_enabled boolean not null default false,
 updated_at timestamptz not null default now()
);

grant usage on schema public,auth to anon,authenticated,service_role;
grant execute on function auth.uid() to anon,authenticated,service_role;
grant select on public.user_roles to authenticated;
grant all on public.user_roles,public.admin_audit_log,public.hub_products,public.products,auth.users to service_role;
grant all on public.feature_flags to service_role;
