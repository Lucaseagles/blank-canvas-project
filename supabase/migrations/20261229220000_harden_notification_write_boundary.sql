-- Copy 03/09 — Pillar 08
-- Notifications are created by trusted database workers and server-side flows.
-- Authenticated consumers may read their own rows and mark unread rows as read,
-- but must not forge, rewrite, or delete notification records.
BEGIN;

-- Remove every broad policy name found in the historical migration chain.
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


-- Preference rows are consumer-editable only for the three public controls.
-- The retention worker's last-sent timestamp remains server-managed.
DROP POLICY IF EXISTS "Users manage their notification preferences" ON public.notification_preferences;

REVOKE ALL ON TABLE public.notification_preferences FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.notification_preferences TO authenticated;
GRANT INSERT (user_id, push_enabled, retention_enabled, frequency_cap_days, updated_at)
  ON TABLE public.notification_preferences TO authenticated;
GRANT UPDATE (user_id, push_enabled, retention_enabled, frequency_cap_days, updated_at)
  ON TABLE public.notification_preferences TO authenticated;
GRANT ALL ON TABLE public.notification_preferences TO service_role;

CREATE POLICY "Users read own notification preferences"
  ON public.notification_preferences
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users create own notification preferences"
  ON public.notification_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own notification preferences"
  ON public.notification_preferences
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

COMMIT;
