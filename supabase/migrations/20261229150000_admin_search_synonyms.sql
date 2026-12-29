-- Administrative synonyms for the existing PostgreSQL lexical/trigram search.
-- Active pairs are public search configuration; writes stay behind the audited Owner RPC.

create table if not exists public.search_synonyms (
  id uuid primary key default gen_random_uuid(),
  term text not null check (length(btrim(term)) between 2 and 120),
  synonym text not null check (length(btrim(synonym)) between 2 and 120),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint search_synonyms_not_identical check (lower(btrim(term)) <> lower(btrim(synonym)))
);

create unique index if not exists search_synonyms_unordered_pair_lower_uidx
  on public.search_synonyms (
    least(lower(btrim(term)), lower(btrim(synonym))),
    greatest(lower(btrim(term)), lower(btrim(synonym)))
  );
create index if not exists search_synonyms_active_term_idx
  on public.search_synonyms (lower(btrim(term))) where is_active;
create index if not exists search_synonyms_active_synonym_idx
  on public.search_synonyms (lower(btrim(synonym))) where is_active;

alter table public.search_synonyms enable row level security;
revoke all privileges on table public.search_synonyms from public, anon, authenticated;
grant select on table public.search_synonyms to anon, authenticated;
grant all privileges on table public.search_synonyms to service_role;

drop policy if exists search_synonyms_public_active_read on public.search_synonyms;
create policy search_synonyms_public_active_read
  on public.search_synonyms for select to anon, authenticated
  using (is_active);

create or replace function public.rubi_manage_search_synonym_audited(
  p_action text,
  p_id uuid,
  p_term text,
  p_synonym text,
  p_is_active boolean,
  p_actor uuid,
  p_expected_updated_at timestamptz default null
) returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_before public.search_synonyms%rowtype;
  v_after public.search_synonyms%rowtype;
  v_id uuid;
  v_action_type text;
begin
  if p_actor is null or not exists (
    select 1 from public.user_roles ur
    where ur.user_id = p_actor and ur.role = 'owner'
  ) then
    raise exception 'Owner authorization required';
  end if;

  if p_action not in ('create', 'update', 'delete') then
    raise exception 'Invalid search synonym action';
  end if;

  if p_action in ('create', 'update') and (
    p_term is null or length(btrim(p_term)) not between 2 and 120
    or p_synonym is null or length(btrim(p_synonym)) not between 2 and 120
    or lower(btrim(p_term)) = lower(btrim(p_synonym))
    or p_is_active is null
  ) then
    raise exception 'Invalid search synonym pair';
  end if;

  if p_action = 'create' then
    insert into public.search_synonyms(term, synonym, is_active)
    values (btrim(p_term), btrim(p_synonym), p_is_active)
    returning * into v_after;
    v_id := v_after.id;
    v_action_type := 'RUBI_SEARCH_SYNONYM_CREATED';
  else
    if p_id is null then raise exception 'Search synonym ID required'; end if;
    select * into v_before
    from public.search_synonyms
    where id = p_id
    for update;
    if not found then raise exception 'Search synonym not found'; end if;
    if p_expected_updated_at is null or v_before.updated_at <> p_expected_updated_at then
      raise exception 'Search synonym changed; reload before retrying';
    end if;

    if p_action = 'delete' then
      delete from public.search_synonyms where id = p_id;
      v_id := p_id;
      v_action_type := 'RUBI_SEARCH_SYNONYM_DELETED';
    else
      update public.search_synonyms
      set term = btrim(p_term),
          synonym = btrim(p_synonym),
          is_active = p_is_active,
          updated_at = now()
      where id = p_id
      returning * into v_after;
      v_id := v_after.id;
      v_action_type := 'RUBI_SEARCH_SYNONYM_UPDATED';
    end if;
  end if;

  insert into public.admin_audit_log(
    actor_user_id, actor_email, action_type, entity_type, entity_id,
    previous_value, new_value
  ) values (
    p_actor, null, v_action_type, 'search_synonyms', v_id,
    case when p_action = 'create' then '{}'::jsonb
      else jsonb_build_object(
        'term', v_before.term,
        'synonym', v_before.synonym,
        'is_active', v_before.is_active,
        'updated_at', v_before.updated_at
      ) end,
    case when p_action = 'delete' then '{}'::jsonb
      else jsonb_build_object(
        'term', v_after.term,
        'synonym', v_after.synonym,
        'is_active', v_after.is_active,
        'updated_at', v_after.updated_at
      ) end
  );

  return jsonb_build_object(
    'id', v_id,
    'row', case when p_action = 'delete' then to_jsonb(v_before) else to_jsonb(v_after) end
  );
end;
$$;

revoke all on function public.rubi_manage_search_synonym_audited(text, uuid, text, text, boolean, uuid, timestamptz)
  from public, anon, authenticated;
grant execute on function public.rubi_manage_search_synonym_audited(text, uuid, text, text, boolean, uuid, timestamptz)
  to service_role;

-- Extend the existing Marketplace search RPC in place; preserve its weighted ranking
-- and result contract. The same active synonym pairs also feed RUBI Store client filtering.
create or replace function public.search_products_fuzzy(search_query text)
returns table (
  id uuid, slug text, title text, description text, category_id uuid,
  current_price numeric, previous_price numeric, discount integer,
  images text[], marketplace text, rating numeric, review_count integer,
  affiliate_url text, demand_score numeric, offer_score numeric,
  relevance_score real, final_score numeric
)
language sql
stable
set search_path to 'public'
as $function$
  with weights as (
    select
      coalesce((select weight from public.personalization_weights where signal_key = 'search_relevance' order by updated_at desc nulls last limit 1), 0.60)::numeric as relevance_weight,
      coalesce((select weight from public.personalization_weights where signal_key = 'demand_score' order by updated_at desc nulls last limit 1), 0.20)::numeric as demand_weight,
      coalesce((select weight from public.personalization_weights where signal_key = 'offer_score' order by updated_at desc nulls last limit 1), 0.20)::numeric as offer_weight
  ),
  normalized_weights as (
    select
      relevance_weight / nullif(relevance_weight + demand_weight + offer_weight, 0) as rw,
      demand_weight / nullif(relevance_weight + demand_weight + offer_weight, 0) as dw,
      offer_weight / nullif(relevance_weight + demand_weight + offer_weight, 0) as ow
    from weights
  ),
  q as (
    select trim(search_query) raw, plainto_tsquery('portuguese', trim(search_query)) tsq
  ),
  expanded_queries as (
    select q.raw as query_text, q.tsq from q
    union
    select s.synonym, plainto_tsquery('portuguese', s.synonym)
    from q join public.search_synonyms s on s.is_active and (lower(btrim(s.term)) = lower(btrim(q.raw)) or to_tsvector('portuguese', s.term) @@ plainto_tsquery('portuguese', q.raw))
    union
    select s.term, plainto_tsquery('portuguese', s.term)
    from q join public.search_synonyms s on s.is_active and (lower(btrim(s.synonym)) = lower(btrim(q.raw)) or to_tsvector('portuguese', s.synonym) @@ plainto_tsquery('portuguese', q.raw))
  ),
  candidates as (
    select p.*,
      max(greatest(
        coalesce(ts_rank_cd(p.search_vector, eq.tsq), 0),
        similarity(coalesce(p.title, ''), eq.query_text)::real * 0.75
          + similarity(coalesce(p.description, ''), eq.query_text)::real * 0.25
      )) as relevance
    from public.products p
    cross join expanded_queries eq
    where coalesce(p.status, 'active') not in ('inactive', 'archived', 'deleted')
      and (
        p.search_vector @@ eq.tsq
        or similarity(coalesce(p.title, ''), eq.query_text) >= 0.22
        or similarity(coalesce(p.description, ''), eq.query_text) >= 0.18
      )
    group by p.id
  )
  select
    c.id, c.slug, c.title, c.description, c.category_id,
    c.current_price, c.previous_price, c.discount, c.images,
    coalesce(m.name, 'External')::text, c.rating, c.review_count,
    c.affiliate_url, coalesce(c.demand_score, 0), coalesce(c.offer_score, 0),
    c.relevance::real,
    (c.relevance * nw.rw
      + least(greatest(coalesce(c.demand_score, 0), 0), 100) / 100.0 * nw.dw
      + least(greatest(coalesce(c.offer_score, 0), 0), 100) / 100.0 * nw.ow)::numeric
  from candidates c
  cross join normalized_weights nw
  left join public.marketplaces m on m.id = c.marketplace_id
  order by (c.relevance * nw.rw + least(greatest(coalesce(c.demand_score, 0), 0), 100) / 100.0 * nw.dw + least(greatest(coalesce(c.offer_score, 0), 0), 100) / 100.0 * nw.ow) desc, c.relevance desc, c.review_count desc nulls last
  limit 100;
$function$;

comment on table public.search_synonyms is
  'Public active search vocabulary. Mutations only through the audited Owner RPC; not consumer search history.';

-- Guard the intended browser boundary after creating the source and RPC.
do $verify$
begin
  if not (select relrowsecurity from pg_class where oid = 'public.search_synonyms'::regclass) then
    raise exception 'search_synonyms must keep RLS enabled';
  end if;
  if not has_table_privilege('anon', 'public.search_synonyms', 'SELECT')
     or not has_table_privilege('authenticated', 'public.search_synonyms', 'SELECT') then
    raise exception 'Active public synonym reads must remain available to search';
  end if;
  if has_table_privilege('anon', 'public.search_synonyms', 'INSERT')
     or has_table_privilege('anon', 'public.search_synonyms', 'UPDATE')
     or has_table_privilege('anon', 'public.search_synonyms', 'DELETE')
     or has_table_privilege('authenticated', 'public.search_synonyms', 'INSERT')
     or has_table_privilege('authenticated', 'public.search_synonyms', 'UPDATE')
     or has_table_privilege('authenticated', 'public.search_synonyms', 'DELETE')
     or has_table_privilege('anon', 'public.search_synonyms', 'TRUNCATE')
     or has_table_privilege('authenticated', 'public.search_synonyms', 'TRUNCATE') then
    raise exception 'Browser write privileges must not exist on search_synonyms';
  end if;
end
$verify$;
