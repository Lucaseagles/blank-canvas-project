-- Copy 03/09 — Pillar 08
-- Notifications are created by trusted database workers and server-side flows.
-- Authenticated consumers may read their own rows and mark unread rows as read,
-- but must not forge, rewrite, or delete notification records.
BEGIN;

DROP POLICY IF EXISTS "Users can manage their own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users manage their own notifications" ON public.notifications;

REVOKE ALL ON TABLE public.notifications FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE (read) ON TABLE public.notifications TO authenticated;
GRANT ALL ON TABLE public.notifications TO service_role;

CREATE POLICY "Authenticated users read own notifications"
  ON public.notifications
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users mark own unread notifications as read"
  ON public.notifications
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id AND read = false)
  WITH CHECK (auth.uid() = user_id AND read = true);

COMMIT;
