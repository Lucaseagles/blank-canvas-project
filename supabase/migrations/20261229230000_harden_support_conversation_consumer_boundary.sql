-- Copy 03/09 — Pillar 09
-- Consumers may maintain their own open support conversation, but only the
-- trusted support administration may resolve/close it.
BEGIN;

DROP POLICY IF EXISTS "Users can view own support conversations" ON public.support_conversations;
DROP POLICY IF EXISTS "Users can create own support conversations" ON public.support_conversations;
DROP POLICY IF EXISTS "Users can update own support conversations" ON public.support_conversations;

REVOKE ALL ON TABLE public.support_conversations FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.support_conversations TO authenticated;
GRANT INSERT (user_id, messages, whatsapp_handoff)
  ON TABLE public.support_conversations TO authenticated;
GRANT UPDATE (messages, whatsapp_handoff)
  ON TABLE public.support_conversations TO authenticated;
GRANT ALL ON TABLE public.support_conversations TO service_role;

CREATE POLICY "Consumers read own support conversations"
  ON public.support_conversations
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Consumers create own open support conversations"
  ON public.support_conversations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id AND resolved = false);

CREATE POLICY "Consumers update own open support conversations"
  ON public.support_conversations
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id AND resolved = false)
  WITH CHECK (auth.uid() = user_id AND resolved = false);

COMMIT;
