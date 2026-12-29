-- Disposable PostgreSQL 17.6 fixture for the new administrative configuration migrations.
create extension if not exists pg_trgm with schema public;

create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
grant usage on schema public to anon, authenticated, service_role;

create table public.user_roles (
  user_id uuid primary key,
  role text not null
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
create table public.marketplaces (
  id uuid primary key default gen_random_uuid(),
  name text not null
);
create table public.personalization_weights (
  signal_key text primary key,
  weight numeric not null,
  updated_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title text not null,
  description text,
  category_id uuid,
  current_price numeric,
  previous_price numeric,
  discount integer,
  images text[] not null default '{}',
  marketplace_id uuid,
  rating numeric,
  review_count integer,
  affiliate_url text,
  demand_score numeric,
  offer_score numeric,
  status text not null default 'active',
  search_vector tsvector not null
);

grant all privileges on public.user_roles, public.admin_audit_log to service_role;
grant all privileges on public.marketplaces, public.personalization_weights, public.products to service_role;
grant select on public.marketplaces, public.personalization_weights, public.products to anon, authenticated;

insert into public.user_roles(user_id,role)
values ('11111111-1111-4111-8111-111111111111','owner');
insert into public.marketplaces(id,name)
values ('22222222-2222-4222-8222-222222222222','Fixture Marketplace');
insert into public.personalization_weights(signal_key,weight)
values ('search_relevance',0.60),('demand_score',0.20),('offer_score',0.20);
insert into public.products(
  id,slug,title,description,category_id,current_price,previous_price,discount,
  images,marketplace_id,rating,review_count,affiliate_url,demand_score,offer_score,status,search_vector
) values (
  '33333333-3333-4333-8333-333333333333','tenis-corrida','Tênis de corrida',
  'Calçado esportivo para corrida','44444444-4444-4444-8444-444444444444',
  199.90,249.90,20,array['https://example.test/tenis.jpg'],
  '22222222-2222-4222-8222-222222222222',4.8,12,'https://example.test/checkout',
  50,70,'active',to_tsvector('portuguese','Tênis de corrida calçado esportivo')
);
