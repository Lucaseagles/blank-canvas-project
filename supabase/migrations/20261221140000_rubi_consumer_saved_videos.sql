-- Persist a consumer's saved native video clips without mixing them with product favorites.
BEGIN;

CREATE TABLE IF NOT EXISTS public.rubi_saved_videos (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  video_id uuid NOT NULL REFERENCES public.videos(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, video_id)
);

CREATE INDEX IF NOT EXISTS rubi_saved_videos_user_created_idx
  ON public.rubi_saved_videos (user_id, created_at DESC);

ALTER TABLE public.rubi_saved_videos ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.rubi_saved_videos FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.rubi_saved_videos TO authenticated;
GRANT ALL ON TABLE public.rubi_saved_videos TO service_role;

DROP POLICY IF EXISTS "Consumers read their saved videos" ON public.rubi_saved_videos;
CREATE POLICY "Consumers read their saved videos"
  ON public.rubi_saved_videos
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.commercial_profiles cp
      WHERE cp.user_id = (SELECT auth.uid()) AND cp.audience = 'consumer'
    )
  );

DROP POLICY IF EXISTS "Consumers save published videos" ON public.rubi_saved_videos;
CREATE POLICY "Consumers save published videos"
  ON public.rubi_saved_videos
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.commercial_profiles cp
      WHERE cp.user_id = (SELECT auth.uid()) AND cp.audience = 'consumer'
    )
    AND EXISTS (
      SELECT 1
      FROM public.videos v
      WHERE v.id = video_id
        AND v.status = 'published'
        AND (v.scheduled_for IS NULL OR v.scheduled_for <= now())
    )
  );

DROP POLICY IF EXISTS "Consumers remove their saved videos" ON public.rubi_saved_videos;
CREATE POLICY "Consumers remove their saved videos"
  ON public.rubi_saved_videos
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

COMMENT ON TABLE public.rubi_saved_videos IS
  'Private per-consumer bookmarks for published native videos; distinct from product favorites and watch history.';

DO $$
BEGIN
  IF NOT (SELECT relrowsecurity FROM pg_catalog.pg_class
          WHERE oid = 'public.rubi_saved_videos'::regclass) THEN
    RAISE EXCEPTION 'rubi_saved_videos must keep RLS enabled';
  END IF;

  IF NOT has_table_privilege('authenticated', 'public.rubi_saved_videos', 'SELECT')
     OR NOT has_table_privilege('authenticated', 'public.rubi_saved_videos', 'INSERT')
     OR NOT has_table_privilege('authenticated', 'public.rubi_saved_videos', 'DELETE')
     OR has_table_privilege('authenticated', 'public.rubi_saved_videos', 'UPDATE')
     OR has_table_privilege('anon', 'public.rubi_saved_videos', 'SELECT')
     OR has_table_privilege('anon', 'public.rubi_saved_videos', 'INSERT')
     OR has_table_privilege('anon', 'public.rubi_saved_videos', 'DELETE') THEN
    RAISE EXCEPTION 'rubi_saved_videos grants do not match the authenticated owner-only contract';
  END IF;
END
$$;

COMMIT;
