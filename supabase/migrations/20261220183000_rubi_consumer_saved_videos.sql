-- Consumer saved videos: explicit, durable bookmarks separate from recommendation signals.
create table if not exists public.rubi_saved_videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint rubi_saved_videos_user_video_unique unique (user_id, video_id)
);

alter table public.rubi_saved_videos enable row level security;

grant select, insert, delete on public.rubi_saved_videos to authenticated;

drop policy if exists "Consumers read own saved videos" on public.rubi_saved_videos;
create policy "Consumers read own saved videos"
  on public.rubi_saved_videos for select to authenticated
  using (auth.uid() = user_id
    and exists (
      select 1 from public.commercial_profiles cp
      where cp.user_id = auth.uid() and cp.audience = 'consumer'
    ));

drop policy if exists "Consumers save own videos" on public.rubi_saved_videos;
create policy "Consumers save own videos"
  on public.rubi_saved_videos for insert to authenticated
  with check (auth.uid() = user_id
    and exists (
      select 1 from public.commercial_profiles cp
      where cp.user_id = auth.uid() and cp.audience = 'consumer'
    ));

drop policy if exists "Consumers remove own saved videos" on public.rubi_saved_videos;
create policy "Consumers remove own saved videos"
  on public.rubi_saved_videos for delete to authenticated
  using (auth.uid() = user_id
    and exists (
      select 1 from public.commercial_profiles cp
      where cp.user_id = auth.uid() and cp.audience = 'consumer'
    ));

create index if not exists idx_rubi_saved_videos_user_created
  on public.rubi_saved_videos (user_id, created_at desc);
