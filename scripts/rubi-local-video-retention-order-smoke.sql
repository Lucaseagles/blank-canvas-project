-- Sprint 379: behavioral proof for video completion ordering on disposable Supabase.
-- The entire fixture rolls back. It creates no real views, sales, or user activity.
\set ON_ERROR_STOP on
begin;

create temp table rubi_retention_fixture_ids (
 master_id uuid not null,
 consumer_id uuid not null,
 supplier_id uuid,
 product_id uuid,
 movement_id uuid,
 variant_id uuid
) on commit drop;

insert into rubi_retention_fixture_ids(master_id,consumer_id)
values (:'master_id'::uuid, :'consumer_id'::uuid);

update rubi_retention_fixture_ids
set supplier_id = (
  insert into public.hub_suppliers(name,fulfillment_mode,active)
  values ('RUBI QA video retention fixture ' || gen_random_uuid()::text,'supplier',true)
  returning id
);

update rubi_retention_fixture_ids
set product_id = (
  insert into public.hub_products(supplier_id,title,active,retail_price,supplier_cost)
  select supplier_id,'RUBI QA video retention fixture',true,1,1
  from rubi_retention_fixture_ids
  returning id
);

update rubi_retention_fixture_ids
set movement_id = (
  insert into public.rubi_movements(product_id,name,audience)
  select product_id,'RUBI QA video retention ordering','consumer'
  from rubi_retention_fixture_ids
  returning id
);

update rubi_retention_fixture_ids
set variant_id = (
  insert into public.rubi_movement_variants(movement_id,name,format,status)
  select movement_id,'RUBI QA retention variant','short_video','review'
  from rubi_retention_fixture_ids
  returning id
);

create temp table rubi_retention_fixture_videos (
 scenario text primary key,
 video_id uuid not null
) on commit drop;

insert into public.videos(title,video_url,status)
values
 ('RUBI QA out-of-order completion','https://example.invalid/rubi-qa-out-of-order','published'),
 ('RUBI QA valid completion','https://example.invalid/rubi-qa-valid','published'),
 ('RUBI QA completion without start','https://example.invalid/rubi-qa-no-start','published'),
 ('RUBI QA cross-user isolation','https://example.invalid/rubi-qa-cross-user','published')
returning id, title
;

-- Build the explicit editorial associations from the four inserted videos.
insert into rubi_retention_fixture_videos(scenario,video_id)
select case title
 when 'RUBI QA out-of-order completion' then 'out_of_order'
 when 'RUBI QA valid completion' then 'valid'
 when 'RUBI QA completion without start' then 'no_start'
 when 'RUBI QA cross-user isolation' then 'cross_user'
end, id
from public.videos
where title in (
 'RUBI QA out-of-order completion',
 'RUBI QA valid completion',
 'RUBI QA completion without start',
 'RUBI QA cross-user isolation'
);

insert into public.rubi_variant_video_links(video_id,variant_id)
select v.video_id,i.variant_id
from rubi_retention_fixture_videos v
cross join rubi_retention_fixture_ids i;

-- Same user: a completion before their first start must not count.
insert into public.analytics_events(user_id,event_type,metadata,created_at)
select i.consumer_id,'video_complete',jsonb_build_object('video_id',v.video_id::text),now()-interval '20 minutes'
from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='out_of_order';
insert into public.analytics_events(user_id,event_type,metadata,created_at)
select i.consumer_id,'video_start',jsonb_build_object('video_id',v.video_id::text),now()-interval '10 minutes'
from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='out_of_order';

-- Same user: a completion after their first start must count.
insert into public.analytics_events(user_id,event_type,metadata,created_at)
select i.consumer_id,'video_start',jsonb_build_object('video_id',v.video_id::text),now()-interval '10 minutes'
from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='valid';
insert into public.analytics_events(user_id,event_type,metadata,created_at)
select i.consumer_id,'video_complete',jsonb_build_object('video_id',v.video_id::text),now()-interval '5 minutes'
from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='valid';

-- Completion without a start must not create a starter or a completion.
insert into public.analytics_events(user_id,event_type,metadata,created_at)
select i.consumer_id,'video_complete',jsonb_build_object('video_id',v.video_id::text),now()-interval '5 minutes'
from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='no_start';

-- Cross-user isolation: another user's completion cannot complete this user's start.
insert into public.analytics_events(user_id,event_type,metadata,created_at)
select i.consumer_id,'video_start',jsonb_build_object('video_id',v.video_id::text),now()-interval '10 minutes'
from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='cross_user';
insert into public.analytics_events(user_id,event_type,metadata,created_at)
select i.master_id,'video_complete',jsonb_build_object('video_id',v.video_id::text),now()-interval '5 minutes'
from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='cross_user';

create temp table rubi_retention_fixture_result as
select r.video_title,r.start_users,r.complete_users,to_jsonb(r) as payload
from rubi_retention_fixture_ids i
cross join lateral public.rubi_variant_video_retention(i.movement_id,30,100) r;

do $$
declare
 v_out_of_order record;
 v_valid record;
 v_no_start record;
 v_cross_user record;
begin
 select * into v_out_of_order from rubi_retention_fixture_result where video_title='RUBI QA out-of-order completion';
 select * into v_valid from rubi_retention_fixture_result where video_title='RUBI QA valid completion';
 select * into v_no_start from rubi_retention_fixture_result where video_title='RUBI QA completion without start';
 select * into v_cross_user from rubi_retention_fixture_result where video_title='RUBI QA cross-user isolation';

 if v_out_of_order.start_users<>1 or v_out_of_order.complete_users<>0 then
  raise exception 'Out-of-order completion incorrectly counted: starts %, completes %',v_out_of_order.start_users,v_out_of_order.complete_users;
 end if;
 if v_valid.start_users<>1 or v_valid.complete_users<>1 then
  raise exception 'Valid completion not counted: starts %, completes %',v_valid.start_users,v_valid.complete_users;
 end if;
 if v_no_start.start_users<>0 or v_no_start.complete_users<>0 then
  raise exception 'Completion without start incorrectly counted: starts %, completes %',v_no_start.start_users,v_no_start.complete_users;
 end if;
 if v_cross_user.start_users<>1 or v_cross_user.complete_users<>0 then
  raise exception 'Cross-user completion incorrectly counted: starts %, completes %',v_cross_user.start_users,v_cross_user.complete_users;
 end if;
 if v_out_of_order.payload ? 'user_id' or v_valid.payload ? 'user_id' or v_no_start.payload ? 'user_id' or v_cross_user.payload ? 'user_id' then
  raise exception 'Retention aggregate exposed a user identifier';
 end if;
end $$;

rollback;
