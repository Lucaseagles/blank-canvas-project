-- Let each signed-in consumer clear only their own saved search queries.
-- Read/insert remain separately scoped; no anonymous or cross-user deletion.
ALTER TABLE public.search_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can delete own search history" ON public.search_history;
CREATE POLICY "Users can delete own search history"
  ON public.search_history
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

REVOKE DELETE ON TABLE public.search_history FROM PUBLIC, anon;
GRANT DELETE ON TABLE public.search_history TO authenticated;
