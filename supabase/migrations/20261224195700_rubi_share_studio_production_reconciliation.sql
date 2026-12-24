-- RUBI Share Studio production reconciliation.
-- Rebuilds only the three verified-missing Share Studio tables, seeds, RLS/grants,
-- and Owner-gated atomic audit RPCs. All source definitions are idempotent.
-- Apply as one forward-only migration after review; do not repair old migration history.
-- Preconditions verified in production: public.user_roles, public.admin_audit_log,
-- public.has_role(uuid, app_role), app_role enum with owner/admin/user.

-- Sprint 38 — Social Sharing
-- Safe/idempotent migration for referral share templates, card configuration and analytics.

create table if not exists public.share_templates (
  id uuid primary key default gen_random_uuid(),
  platform text not null unique check (platform in ('tiktok','instagram','kwai','telegram','whatsapp')),
  caption_template text not null,
  max_length integer not null default 280 check (max_length > 0 and max_length <= 4096),
  hashtags text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Telegram supports captions/messages up to 4096 characters. Reconcile an
-- existing table as well as a fresh install; the previous 4000 cap rejected
-- the platform's own seeded template during clean local bootstrap.
alter table public.share_templates
  drop constraint if exists share_templates_max_length_check;
alter table public.share_templates
  add constraint share_templates_max_length_check
  check (max_length > 0 and max_length <= 4096);

create table if not exists public.share_card_config (
  id uuid primary key default gen_random_uuid(),
  config_key text not null unique,
  config_value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.share_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  referral_code text not null,
  platform text not null check (platform in ('tiktok','instagram','kwai','telegram','whatsapp')),
  format text not null check (format in ('9_16','1_1')),
  shared_at timestamptz not null default now()
);

create index if not exists idx_share_templates_platform_s38 on public.share_templates(platform);
create index if not exists idx_share_history_user_s38 on public.share_history(user_id);
create index if not exists idx_share_history_platform_s38 on public.share_history(platform);
create index if not exists idx_share_history_shared_at_s38 on public.share_history(shared_at desc);

alter table public.share_templates enable row level security;
alter table public.share_card_config enable row level security;
alter table public.share_history enable row level security;

-- Remove permissive policies from earlier drafts, if they exist.
drop policy if exists "Enable all for authenticated users" on public.share_templates;
drop policy if exists "Enable all for authenticated users" on public.share_card_config;
drop policy if exists "Enable insert for authenticated users" on public.share_history;
drop policy if exists "Enable select for authenticated users" on public.share_history;
drop policy if exists share_templates_public_read_s38 on public.share_templates;
drop policy if exists share_templates_owner_write_s38 on public.share_templates;
drop policy if exists share_card_config_authenticated_read_s38 on public.share_card_config;
drop policy if exists share_card_config_owner_write_s38 on public.share_card_config;
drop policy if exists share_history_owner_insert_s38 on public.share_history;
drop policy if exists share_history_owner_select_s38 on public.share_history;

create policy share_templates_public_read_s38
on public.share_templates
for select
to anon, authenticated
using (is_active = true);

create policy share_templates_owner_write_s38
on public.share_templates
for all
to authenticated
using (public.has_role((select auth.uid()), 'owner'))
with check (public.has_role((select auth.uid()), 'owner'));

create policy share_card_config_authenticated_read_s38
on public.share_card_config
for select
to authenticated
using (true);

create policy share_card_config_owner_write_s38
on public.share_card_config
for all
to authenticated
using (public.has_role((select auth.uid()), 'owner'))
with check (public.has_role((select auth.uid()), 'owner'));

create policy share_history_owner_insert_s38
on public.share_history
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy share_history_owner_select_s38
on public.share_history
for select
to authenticated
using ((select auth.uid()) = user_id or public.has_role((select auth.uid()), 'owner'));

grant select on public.share_templates to anon, authenticated;
grant select, insert, update, delete on public.share_templates to authenticated;
grant select on public.share_card_config to authenticated;
grant update, delete, insert on public.share_card_config to authenticated;
grant select, insert on public.share_history to authenticated;

insert into public.share_templates (platform, caption_template, max_length, hashtags, is_active)
values
('tiktok', E'🎁 Ganhe recompensas exclusivas com meu código de indicação!\n\nBaixe o app e use o código: {code}\n\n{link}\n\n#indicacao #recompensas #app', 280, array['indicacao','recompensas','app'], true),
('instagram', E'✨ Descubra recompensas incríveis usando meu código de indicação!\n\n{emoji} Use o código: {code}\n🔗 Link: {link}\n\nGanhe {reward} e aproveite ofertas exclusivas!', 280, array['indicacao','recompensas','app','ofertas'], true),
('kwai', E'🎁 Ganhe presentes usando meu código!\nCódigo: {code}\n{link}\n\n#indicacao #recompensas', 280, array['indicacao','recompensas'], true),
('telegram', E'🎁 Use meu código de indicação e ganhe recompensas!\n\nCódigo: {code}\nLink: {link}\n\nAproveite! 💰', 4096, array['indicacao','recompensas'], true),
('whatsapp', E'🎁 Olá! Use meu código de indicação e ganhe {reward}:\n\nCódigo: {code}\nLink: {link}\n\nVem comigo! 🚀', 2000, array['indicacao','recompensas'], true)
on conflict (platform) do update set
  caption_template = excluded.caption_template,
  max_length = excluded.max_length,
  hashtags = excluded.hashtags,
  is_active = excluded.is_active,
  updated_at = now();

insert into public.share_card_config (config_key, config_value)
values
('card_style', '{"primary_color":"#6366F1","secondary_color":"#8B5CF6","text_color":"#FFFFFF","background":"#0A0A0F","accent_color":"#FBBF24"}'::jsonb),
('card_texts', '{"title":"Ganhe Recompensas Exclusivas","subtitle":"Use meu código de indicação","cta":"Baixe o app agora","reward_label":"Ganhe {reward} ao se cadastrar"}'::jsonb)
on conflict (config_key) do nothing;


-- Security hardening from Sprint 38, applied in the same migration transaction.
-- Sprint 38 — Social Sharing security hardening
-- The application client must never be able to modify global sharing configuration unless the caller is Owner.

revoke all on public.share_templates from anon;
revoke all on public.share_card_config from anon;
revoke all on public.share_history from anon;

grant select on public.share_templates to anon, authenticated;
grant select, insert, update, delete on public.share_templates to authenticated;
grant select on public.share_card_config to authenticated;
grant insert, update, delete on public.share_card_config to authenticated;
grant select, insert on public.share_history to authenticated;

-- Keep public users limited to active templates. Owner can inspect inactive templates through the owner policy.
drop policy if exists share_templates_owner_write_s38 on public.share_templates;
create policy share_templates_owner_write_s38
on public.share_templates
for all
to authenticated
using (public.has_role((select auth.uid()), 'owner'))
with check (public.has_role((select auth.uid()), 'owner'));

drop policy if exists share_templates_owner_select_s38 on public.share_templates;
create policy share_templates_owner_select_s38
on public.share_templates
for select
to authenticated
using (public.has_role((select auth.uid()), 'owner'));

drop policy if exists share_card_config_owner_write_s38 on public.share_card_config;
create policy share_card_config_owner_write_s38
on public.share_card_config
for all
to authenticated
using (public.has_role((select auth.uid()), 'owner'))
with check (public.has_role((select auth.uid()), 'owner'));

drop policy if exists share_history_owner_select_s38 on public.share_history;
create policy share_history_owner_select_s38
on public.share_history
for select
to authenticated
using ((select auth.uid()) = user_id or public.has_role((select auth.uid()), 'owner'));


-- Atomic Owner-audited write paths from Sprint 362.
-- Sprint 362: Social Sharing Studio configuration changes must be audited atomically.
-- Share history remains a user-owned event; this migration only hardens global templates/card configuration.

drop policy if exists share_templates_owner_write_s38 on public.share_templates;
drop policy if exists share_templates_owner_select_s38 on public.share_templates;
create policy share_templates_owner_select_s38
  on public.share_templates for select to authenticated
  using (public.has_role((select auth.uid()), 'owner'));

drop policy if exists share_card_config_owner_write_s38 on public.share_card_config;
drop policy if exists share_card_config_authenticated_read_s38 on public.share_card_config;
drop policy if exists share_card_config_owner_select_s38 on public.share_card_config;
create policy share_card_config_owner_select_s38
  on public.share_card_config for select to authenticated
  using (public.has_role((select auth.uid()), 'owner'));

revoke insert, update, delete on public.share_templates from public, anon, authenticated;
revoke insert, update, delete on public.share_card_config from public, anon, authenticated;
grant select on public.share_templates to anon, authenticated;
grant select on public.share_card_config to authenticated;
grant all privileges on public.share_templates, public.share_card_config to service_role;

create or replace function public.rubi_update_share_template_audited(
  p_template_id uuid,
  p_caption_template text,
  p_max_length integer,
  p_hashtags text[],
  p_is_active boolean,
  p_actor uuid
) returns jsonb
language plpgsql
security invoker
set search_path=''
as $fn$
declare
  v_before public.share_templates%rowtype;
  v_after public.share_templates%rowtype;
  v_entity_id_is_uuid boolean;
begin
  if p_actor is null or not exists (
    select 1 from public.user_roles r where r.user_id=p_actor and r.role='owner'
  ) then raise exception 'Owner authorization required'; end if;
  if p_template_id is null or p_is_active is null
    or p_caption_template is null or length(btrim(p_caption_template)) not between 1 and 4096
    or p_max_length is null or p_max_length not between 1 and 4096
    or p_hashtags is null or cardinality(p_hashtags)>40
    or exists(select 1 from unnest(p_hashtags) h where length(h)>80) then
    raise exception 'Invalid social share template';
  end if;
  select * into v_before from public.share_templates where id=p_template_id for update;
  if not found then raise exception 'Social share template not found'; end if;
  update public.share_templates set
    caption_template=btrim(p_caption_template), max_length=p_max_length,
    hashtags=p_hashtags, is_active=p_is_active, updated_at=now()
  where id=p_template_id returning * into v_after;
  select a.atttypid='uuid'::regtype into v_entity_id_is_uuid
    from pg_attribute a
    where a.attrelid='public.admin_audit_log'::regclass and a.attname='entity_id'
      and a.attnum>0 and not a.attisdropped;
  if v_entity_id_is_uuid is null then raise exception 'admin_audit_log.entity_id column missing'; end if;
  if v_entity_id_is_uuid then
    execute 'insert into public.admin_audit_log(actor_user_id,actor_email,action_type,entity_type,entity_id,previous_value,new_value) values ($1,null,$2,$3,$4,$5,$6)'
      using p_actor,'RUBI_SHARE_TEMPLATE_UPDATED','share_templates',v_after.id,
        jsonb_build_object('platform',v_before.platform,'active',v_before.is_active,
          'caption_length',length(v_before.caption_template),'max_length',v_before.max_length,
          'hashtag_count',cardinality(v_before.hashtags)),
        jsonb_build_object('platform',v_after.platform,'active',v_after.is_active,
          'caption_length',length(v_after.caption_template),'max_length',v_after.max_length,
          'hashtag_count',cardinality(v_after.hashtags));
  else
    execute 'insert into public.admin_audit_log(actor_user_id,actor_email,action_type,entity_type,entity_id,previous_value,new_value) values ($1,null,$2,$3,$4,$5,$6)'
      using p_actor,'RUBI_SHARE_TEMPLATE_UPDATED','share_templates',v_after.id::text,
        jsonb_build_object('platform',v_before.platform,'active',v_before.is_active,
          'caption_length',length(v_before.caption_template),'max_length',v_before.max_length,
          'hashtag_count',cardinality(v_before.hashtags)),
        jsonb_build_object('platform',v_after.platform,'active',v_after.is_active,
          'caption_length',length(v_after.caption_template),'max_length',v_after.max_length,
          'hashtag_count',cardinality(v_after.hashtags));
  end if;
  return jsonb_build_object('id',v_after.id,'platform',v_after.platform,
    'caption_template',v_after.caption_template,'max_length',v_after.max_length,
    'hashtags',v_after.hashtags,'is_active',v_after.is_active,'updated_at',v_after.updated_at);
end;
$fn$;

create or replace function public.rubi_update_share_card_config_audited(
  p_style jsonb,
  p_texts jsonb,
  p_actor uuid
) returns jsonb
language plpgsql
security invoker
set search_path=''
as $fn$
declare
  v_style_before jsonb;
  v_text_before jsonb;
  v_style_after jsonb;
  v_text_after jsonb;
  v_style_id uuid;
  v_text_id uuid;
  v_entity_id_is_uuid boolean;
begin
  if p_actor is null or not exists (
    select 1 from public.user_roles r where r.user_id=p_actor and r.role='owner'
  ) then raise exception 'Owner authorization required'; end if;
  if jsonb_typeof(p_style)<>'object' or jsonb_typeof(p_texts)<>'object'
    or (select count(*) from jsonb_object_keys(p_style))<>5
    or (select count(*) from jsonb_object_keys(p_texts))<>4
    or not (p_style ?& array['primary_color','secondary_color','text_color','background','accent_color'])
    or not (p_texts ?& array['title','subtitle','cta','reward_label']) then
    raise exception 'Invalid social share card configuration';
  end if;
  if exists(select 1 from jsonb_each_text(p_style) e where length(e.value)>100)
    or exists(select 1 from jsonb_each_text(p_texts) e where length(e.value)>500) then
    raise exception 'Social share card configuration value too long';
  end if;
  select id,config_value into v_style_id,v_style_before from public.share_card_config where config_key='card_style' for update;
  select id,config_value into v_text_id,v_text_before from public.share_card_config where config_key='card_texts' for update;
  if v_style_before is null or v_text_before is null then raise exception 'Social share card configuration rows missing'; end if;
  update public.share_card_config set config_value=p_style,updated_at=now()
    where config_key='card_style' returning config_value into v_style_after;
  update public.share_card_config set config_value=p_texts,updated_at=now()
    where config_key='card_texts' returning config_value into v_text_after;
  select a.atttypid='uuid'::regtype into v_entity_id_is_uuid
    from pg_attribute a
    where a.attrelid='public.admin_audit_log'::regclass and a.attname='entity_id'
      and a.attnum>0 and not a.attisdropped;
  if v_entity_id_is_uuid is null then raise exception 'admin_audit_log.entity_id column missing'; end if;
  if v_entity_id_is_uuid then
    execute 'insert into public.admin_audit_log(actor_user_id,actor_email,action_type,entity_type,entity_id,previous_value,new_value) values ($1,null,$2,$3,$4,$5,$6),($1,null,$2,$3,$7,$8,$9)'
      using p_actor,'RUBI_SHARE_CARD_CONFIG_UPDATED','share_card_config',v_style_id,
        jsonb_build_object('keys',array(select jsonb_object_keys(v_style_before))),
        jsonb_build_object('keys',array(select jsonb_object_keys(v_style_after))),
        v_text_id,
        jsonb_build_object('keys',array(select jsonb_object_keys(v_text_before))),
        jsonb_build_object('keys',array(select jsonb_object_keys(v_text_after)));
  else
    execute 'insert into public.admin_audit_log(actor_user_id,actor_email,action_type,entity_type,entity_id,previous_value,new_value) values ($1,null,$2,$3,$4,$5,$6),($1,null,$2,$3,$7,$8,$9)'
      using p_actor,'RUBI_SHARE_CARD_CONFIG_UPDATED','share_card_config','card_style',
        jsonb_build_object('keys',array(select jsonb_object_keys(v_style_before))),
        jsonb_build_object('keys',array(select jsonb_object_keys(v_style_after))),
        'card_texts',
        jsonb_build_object('keys',array(select jsonb_object_keys(v_text_before))),
        jsonb_build_object('keys',array(select jsonb_object_keys(v_text_after)));
  end if;
  return jsonb_build_object('card_style',v_style_after,'card_texts',v_text_after);
end;
$fn$;

revoke all on function public.rubi_update_share_template_audited(uuid,text,integer,text[],boolean,uuid)
  from public,anon,authenticated;
grant execute on function public.rubi_update_share_template_audited(uuid,text,integer,text[],boolean,uuid)
  to service_role;
revoke all on function public.rubi_update_share_card_config_audited(jsonb,jsonb,uuid)
  from public,anon,authenticated;
grant execute on function public.rubi_update_share_card_config_audited(jsonb,jsonb,uuid)
  to service_role;

comment on function public.rubi_update_share_template_audited(uuid,text,integer,text[],boolean,uuid)
  is 'Owner-only social sharing template update with row lock, service-role execution and sanitized atomic audit.';
comment on function public.rubi_update_share_card_config_audited(jsonb,jsonb,uuid)
  is 'Owner-only atomic social sharing card configuration update with sanitized audit; config values are never copied into audit payloads.';
