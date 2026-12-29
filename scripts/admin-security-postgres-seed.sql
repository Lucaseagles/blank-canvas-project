-- Disposable PostgreSQL 17.6 fixture. Never run against production.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create role supabase_admin nologin;
grant usage, create on schema public to supabase_admin;
grant usage on schema public to anon, authenticated;

alter default privileges for role postgres in schema public
  grant all privileges on tables to anon, authenticated;
alter default privileges for role supabase_admin in schema public
  grant all privileges on tables to anon, authenticated;

create table public.preexisting_postgres_table (id integer primary key);
alter table public.preexisting_postgres_table enable row level security;
grant all privileges on table public.preexisting_postgres_table to anon, authenticated;

set role supabase_admin;
create table public.preexisting_supabase_admin_table (id integer primary key);
alter table public.preexisting_supabase_admin_table enable row level security;
reset role;
