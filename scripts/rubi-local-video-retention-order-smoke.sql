-- Sprint 379 behavioral proof; disposable Supabase only. All rows roll back.
\set ON_ERROR_STOP on
begin;
create temp table rubi_retention_fixture_ids(master_id uuid not null,consumer_id uuid not null,supplier_id uuid,product_id uuid,movement_id uuid,variant_id uuid) on commit drop;
insert into rubi_retention_fixture_ids(master_id,consumer_id) values (:'master_id'::uuid,:'consumer_id'::uuid);
do $$
declare s uuid;p uuid;m uuid;v uuid;
begin
 insert into public.hub_suppliers(name,fulfillment_mode,active) values ('RUBI QA retention '||gen_random_uuid()::text,'supplier',true) returning id into s;
 insert into public.hub_products(supplier_id,title,active,retail_price,supplier_cost) values(s,'RUBI QA retention fixture',true,1,1) returning id into p;
 insert into public.rubi_movements(product_id,name,audience) values(p,'RUBI QA retention ordering','consumer') returning id into m;
 insert into public.rubi_movement_variants(movement_id,name,format,status) values(m,'RUBI QA retention variant','short_video','review') returning id into v;
 update rubi_retention_fixture_ids set supplier_id=s,product_id=p,movement_id=m,variant_id=v;
end $$;
create temp table rubi_retention_fixture_videos(scenario text primary key,video_id uuid not null) on commit drop;
with inserted as (
 insert into public.videos(title,video_url,status) values
 ('RUBI QA out-of-order completion','https://example.invalid/rubi-qa-out-of-order','published'),
 ('RUBI QA valid completion','https://example.invalid/rubi-qa-valid','published'),
 ('RUBI QA completion without start','https://example.invalid/rubi-qa-no-start','published'),
 ('RUBI QA cross-user isolation','https://example.invalid/rubi-qa-cross-user','published')
 returning id,title
)
insert into rubi_retention_fixture_videos
select case title when 'RUBI QA out-of-order completion' then 'out_of_order' when 'RUBI QA valid completion' then 'valid' when 'RUBI QA completion without start' then 'no_start' else 'cross_user' end,id from inserted;
insert into public.rubi_variant_video_links(video_id,variant_id) select v.video_id,i.variant_id from rubi_retention_fixture_videos v cross join rubi_retention_fixture_ids i;
-- Earlier completion must not count.
insert into public.analytics_events(user_id,event_type,metadata,created_at) select i.consumer_id,'video_complete',jsonb_build_object('video_id',v.video_id::text),now()-interval '20 minutes' from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='out_of_order';
insert into public.analytics_events(user_id,event_type,metadata,created_at) select i.consumer_id,'video_start',jsonb_build_object('video_id',v.video_id::text),now()-interval '10 minutes' from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='out_of_order';
-- Later completion must count.
insert into public.analytics_events(user_id,event_type,metadata,created_at) select i.consumer_id,'VIDEO_START',jsonb_build_object('video_id',v.video_id::text),now()-interval '10 minutes' from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='valid';
insert into public.analytics_events(user_id,event_type,metadata,created_at) select i.consumer_id,'VIDEO_COMPLETE',jsonb_build_object('video_id',v.video_id::text),now()-interval '5 minutes' from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='valid';
-- Completion without a start must not count.
insert into public.analytics_events(user_id,event_type,metadata,created_at) select i.consumer_id,'video_complete',jsonb_build_object('video_id',v.video_id::text),now()-interval '5 minutes' from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='no_start';
-- A different user's completion cannot complete this user's start.
insert into public.analytics_events(user_id,event_type,metadata,created_at) select i.consumer_id,'video_start',jsonb_build_object('video_id',v.video_id::text),now()-interval '10 minutes' from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='cross_user';
insert into public.analytics_events(user_id,event_type,metadata,created_at) select i.master_id,'video_complete',jsonb_build_object('video_id',v.video_id::text),now()-interval '5 minutes' from rubi_retention_fixture_ids i cross join rubi_retention_fixture_videos v where v.scenario='cross_user';
create temp table rubi_retention_fixture_result on commit drop as
select r.video_title,r.start_users,r.complete_users,to_jsonb(r) payload from rubi_retention_fixture_ids i cross join lateral public.rubi_variant_video_retention(i.movement_id,30,100) r;
do $$
declare a record;b record;c record;d record;
begin
 select * into a from rubi_retention_fixture_result where video_title='RUBI QA out-of-order completion';
 select * into b from rubi_retention_fixture_result where video_title='RUBI QA valid completion';
 select * into c from rubi_retention_fixture_result where video_title='RUBI QA completion without start';
 select * into d from rubi_retention_fixture_result where video_title='RUBI QA cross-user isolation';
 if a.start_users<>1 or a.complete_users<>0 then raise exception 'Out-of-order case failed: %, %',a.start_users,a.complete_users; end if;
 if b.start_users<>1 or b.complete_users<>1 then raise exception 'Valid completion case failed: %, %',b.start_users,b.complete_users; end if;
 if c.start_users<>0 or c.complete_users<>0 then raise exception 'No-start case failed: %, %',c.start_users,c.complete_users; end if;
 if d.start_users<>1 or d.complete_users<>0 then raise exception 'Cross-user isolation failed: %, %',d.start_users,d.complete_users; end if;
 if a.payload?'user_id' or b.payload?'user_id' or c.payload?'user_id' or d.payload?'user_id' then raise exception 'Aggregate exposes user identifier'; end if;
end $$;
rollback;
