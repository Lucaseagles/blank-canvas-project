-- Consumer navigation configuration is distinct from Home content modules.
-- Route targets are seeded and immutable; administrators can edit labels, icons,
-- visibility, shortcut placement and order only.

create table if not exists public.consumer_navigation_items (
  id uuid primary key default gen_random_uuid(),
  item_key text not null unique check (item_key ~ '^[a-z_]+$'),
  label text not null check (length(btrim(label)) between 2 and 40),
  href text not null,
  icon_key text not null check (icon_key in ('shopping-bag','store','search','grid','heart','play','bell','history','tag','user')),
  is_enabled boolean not null default true,
  display_order integer not null default 0 check (display_order between 0 and 1000),
  show_in_quick_actions boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint consumer_navigation_href_allowlist check (href in (
    '/comprar','/feed','/products','/hub-shop','/search','/categories',
    '/deals','/trending','/videos','/alerts','/favorites','/history',
    '/my-coupons','/profile'
  ))
);

create index if not exists consumer_navigation_enabled_order_idx
  on public.consumer_navigation_items (display_order, item_key)
  where is_enabled;

insert into public.consumer_navigation_items
  (item_key,label,href,icon_key,is_enabled,display_order,show_in_quick_actions)
values
  ('comprar','Comprar','/comprar','shopping-bag',true,1,false),
  ('feed','Feed','/feed','shopping-bag',true,2,true),
  ('achadinhos','Achadinhos','/products','shopping-bag',true,3,false),
  ('rubi_store','RUBI Store','/hub-shop','store',true,4,false),
  ('buscar','Buscar','/search','search',true,5,false),
  ('categorias','Categorias','/categories','grid',true,6,true),
  ('ofertas','Ofertas','/deals','shopping-bag',true,7,false),
  ('interesse','Seu interesse','/trending','heart',true,8,false),
  ('videos','Vídeos','/videos','play',true,9,true),
  ('alertas','Alertas','/alerts','bell',true,10,true),
  ('favoritos','Favoritos','/favorites','heart',true,11,true),
  ('historico','Histórico','/history','history',true,12,false),
  ('cupons','Meus Cupons','/my-coupons','tag',true,13,true),
  ('perfil','Meu perfil','/profile','user',true,14,false)
on conflict (item_key) do nothing;

alter table public.consumer_navigation_items enable row level security;
revoke all privileges on table public.consumer_navigation_items from public, anon, authenticated;
grant select on table public.consumer_navigation_items to anon, authenticated;
grant all privileges on table public.consumer_navigation_items to service_role;

drop policy if exists consumer_navigation_public_enabled_read on public.consumer_navigation_items;
create policy consumer_navigation_public_enabled_read
  on public.consumer_navigation_items for select to anon, authenticated
  using (is_enabled);

create or replace function public.rubi_update_consumer_navigation_item_audited(
  p_item_key text,
  p_label text,
  p_icon_key text,
  p_is_enabled boolean,
  p_display_order integer,
  p_show_in_quick_actions boolean,
  p_actor uuid,
  p_expected_updated_at timestamptz
) returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_before public.consumer_navigation_items%rowtype;
  v_after public.consumer_navigation_items%rowtype;
begin
  if p_actor is null or not exists (
    select 1 from public.user_roles ur
    where ur.user_id = p_actor and ur.role = 'owner'
  ) then
    raise exception 'Owner authorization required';
  end if;

  if p_item_key is null or p_label is null or p_icon_key is null or p_display_order is null
    or length(btrim(p_label)) not between 2 and 40
    or p_icon_key not in ('shopping-bag','store','search','grid','heart','play','bell','history','tag','user')
    or p_is_enabled is null
    or p_display_order not between 0 and 1000
    or p_show_in_quick_actions is null
    or p_expected_updated_at is null then
    raise exception 'Invalid consumer navigation configuration';
  end if;

  select * into v_before
  from public.consumer_navigation_items
  where item_key = p_item_key
  for update;
  if not found then raise exception 'Navigation item not found'; end if;
  if v_before.updated_at <> p_expected_updated_at then
    raise exception 'Navigation changed; reload before saving';
  end if;

  update public.consumer_navigation_items
  set label = btrim(p_label),
      icon_key = p_icon_key,
      is_enabled = p_is_enabled,
      display_order = p_display_order,
      show_in_quick_actions = p_show_in_quick_actions,
      updated_at = now()
  where item_key = p_item_key
  returning * into v_after;

  insert into public.admin_audit_log(
    actor_user_id, actor_email, action_type, entity_type, entity_id,
    previous_value, new_value
  ) values (
    p_actor, null, 'RUBI_CONSUMER_NAVIGATION_UPDATED',
    'consumer_navigation', v_after.id,
    jsonb_build_object(
      'label',v_before.label,'icon_key',v_before.icon_key,
      'is_enabled',v_before.is_enabled,'display_order',v_before.display_order,
      'show_in_quick_actions',v_before.show_in_quick_actions
    ),
    jsonb_build_object(
      'label',v_after.label,'icon_key',v_after.icon_key,
      'is_enabled',v_after.is_enabled,'display_order',v_after.display_order,
      'show_in_quick_actions',v_after.show_in_quick_actions
    )
  );

  return jsonb_build_object('row',to_jsonb(v_after));
end;
$$;

revoke all on function public.rubi_update_consumer_navigation_item_audited(text,text,text,boolean,integer,boolean,uuid,timestamptz)
  from public, anon, authenticated;
grant execute on function public.rubi_update_consumer_navigation_item_audited(text,text,text,boolean,integer,boolean,uuid,timestamptz)
  to service_role;

comment on table public.consumer_navigation_items is
  'Canonical consumer account/mobile navigation and desktop quick-action configuration; route targets are allowlisted and immutable.';

do $verify$
begin
  if not (select relrowsecurity from pg_class where oid = 'public.consumer_navigation_items'::regclass) then
    raise exception 'Consumer navigation must keep RLS enabled';
  end if;
  if not has_table_privilege('anon','public.consumer_navigation_items','SELECT')
     or not has_table_privilege('authenticated','public.consumer_navigation_items','SELECT') then
    raise exception 'Public consumer navigation reads must remain available';
  end if;
  if has_table_privilege('anon','public.consumer_navigation_items','INSERT')
     or has_table_privilege('anon','public.consumer_navigation_items','UPDATE')
     or has_table_privilege('anon','public.consumer_navigation_items','DELETE')
     or has_table_privilege('authenticated','public.consumer_navigation_items','INSERT')
     or has_table_privilege('authenticated','public.consumer_navigation_items','UPDATE')
     or has_table_privilege('authenticated','public.consumer_navigation_items','DELETE')
     or has_table_privilege('anon','public.consumer_navigation_items','TRUNCATE')
     or has_table_privilege('authenticated','public.consumer_navigation_items','TRUNCATE') then
    raise exception 'Consumer navigation must remain read-only for browser roles';
  end if;
  if (select count(*) from public.consumer_navigation_items) <> 14 then
    raise exception 'Consumer navigation seed must contain all 14 canonical destinations';
  end if;
end
$verify$;
