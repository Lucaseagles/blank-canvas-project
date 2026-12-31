-- Copy 03/09 — P09: append-only human replies kept separate from consumer/AI JSONB.
BEGIN;

CREATE TABLE IF NOT EXISTS public.support_conversation_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.support_conversations(id) ON DELETE CASCADE,
  author_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 5000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS support_conversation_replies_conversation_created_idx
  ON public.support_conversation_replies (conversation_id, created_at, id);

ALTER TABLE public.support_conversation_replies ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.support_conversation_replies FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.support_conversation_replies TO authenticated;
GRANT ALL ON TABLE public.support_conversation_replies TO service_role;

CREATE POLICY "Consumers read human replies in their own conversations"
  ON public.support_conversation_replies
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.support_conversations c
      WHERE c.id = support_conversation_replies.conversation_id
        AND c.user_id = auth.uid()
    )
  );

CREATE OR REPLACE FUNCTION public.rubi_create_support_conversation_reply(
  p_conversation_id uuid,
  p_body text,
  p_actor uuid
) RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $rubi$
DECLARE
  v_reply_id uuid;
  v_user_id uuid;
  v_resolved boolean;
  v_body text := btrim(coalesce(p_body, ''));
BEGIN
  IF p_actor IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.user_roles r
    WHERE r.user_id = p_actor AND r.role IN ('owner', 'support_admin')
  ) THEN
    RAISE EXCEPTION 'Owner or Support Admin authorization required';
  END IF;

  IF p_conversation_id IS NULL OR char_length(v_body) NOT BETWEEN 1 AND 5000 THEN
    RAISE EXCEPTION 'Invalid support reply';
  END IF;

  SELECT c.user_id, c.resolved INTO v_user_id, v_resolved
  FROM public.support_conversations c
  WHERE c.id = p_conversation_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Support conversation not found';
  END IF;
  IF v_resolved IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'Only open support conversations accept replies';
  END IF;

  INSERT INTO public.support_conversation_replies (
    conversation_id, author_user_id, body
  ) VALUES (
    p_conversation_id, p_actor, v_body
  ) RETURNING id INTO v_reply_id;

  -- Create an in-app inbox item in the same transaction as the human reply.
  -- Do not copy the reply body into notifications or claim external Push delivery.
  INSERT INTO public.notifications (user_id, type, title, body, product_id)
  VALUES (
    v_user_id,
    'support_reply',
    'A equipe RUBI respondeu',
    'Há uma nova resposta da equipe na sua solicitação de suporte. Abra o atendimento para continuar.',
    NULL
  );

  INSERT INTO public.admin_audit_log (
    actor_user_id, action_type, entity_type, entity_id, previous_value, new_value
  ) VALUES (
    p_actor,
    'RUBI_SUPPORT_HUMAN_REPLY_CREATED',
    'support_conversation',
    p_conversation_id::text,
    jsonb_build_object('reply_count_change', 0),
    jsonb_build_object('reply_id', v_reply_id, 'body_length', char_length(v_body))
  );

  RETURN v_reply_id;
END;
$rubi$;

REVOKE ALL ON FUNCTION public.rubi_create_support_conversation_reply(uuid, text, uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rubi_create_support_conversation_reply(uuid, text, uuid)
  TO service_role;


-- Extend the existing conversation record; do not introduce a parallel ticket table.
-- Consumer clients may mutate only the conversation payload and handoff flag.
-- Internal assignment/resolution metadata is server-only, even though the row is consumer-owned.
REVOKE ALL PRIVILEGES ON TABLE public.support_conversations FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, user_id, messages, resolved, whatsapp_handoff, created_at, updated_at)
  ON TABLE public.support_conversations TO authenticated;
GRANT INSERT (user_id, messages, whatsapp_handoff)
  ON TABLE public.support_conversations TO authenticated;
GRANT UPDATE (messages, whatsapp_handoff)
  ON TABLE public.support_conversations TO authenticated;
GRANT ALL PRIVILEGES ON TABLE public.support_conversations TO service_role;

ALTER TABLE public.support_conversations
  ADD COLUMN IF NOT EXISTS assigned_to uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS resolved_at timestamptz,
  ADD COLUMN IF NOT EXISTS resolved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS resolution_reason text;

CREATE INDEX IF NOT EXISTS support_conversations_assigned_to_open_idx
  ON public.support_conversations (assigned_to, updated_at DESC)
  WHERE resolved IS NOT TRUE;

CREATE OR REPLACE FUNCTION public.rubi_assign_support_conversation(
  p_conversation_id uuid,
  p_target uuid,
  p_actor uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $rubi$
DECLARE
  v_previous_assignee uuid;
  v_resolved boolean;
BEGIN
  IF p_actor IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.user_roles r
    WHERE r.user_id = p_actor AND r.role IN ('owner', 'support_admin')
  ) THEN
    RAISE EXCEPTION 'Owner or Support Admin authorization required';
  END IF;

  IF p_target IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.user_roles r
    WHERE r.user_id = p_target AND r.role IN ('owner', 'support_admin')
  ) THEN
    RAISE EXCEPTION 'Assignee must be an Owner or Support Admin';
  END IF;

  SELECT c.assigned_to, c.resolved
    INTO v_previous_assignee, v_resolved
  FROM public.support_conversations c
  WHERE c.id = p_conversation_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Support conversation not found';
  END IF;
  IF v_resolved IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'Resolved conversations cannot be reassigned';
  END IF;

  UPDATE public.support_conversations
  SET assigned_to = p_target, updated_at = now()
  WHERE id = p_conversation_id;

  INSERT INTO public.admin_audit_log (
    actor_user_id, action_type, entity_type, entity_id, previous_value, new_value
  ) VALUES (
    p_actor, 'RUBI_SUPPORT_CONVERSATION_ASSIGNED', 'support_conversation', p_conversation_id::text,
    jsonb_build_object('assigned_to', v_previous_assignee),
    jsonb_build_object('assigned_to', p_target)
  );
END;
$rubi$;

CREATE OR REPLACE FUNCTION public.rubi_resolve_support_conversation(
  p_conversation_id uuid,
  p_reason text,
  p_actor uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $rubi$
DECLARE
  v_resolved boolean;
  v_reason text := btrim(coalesce(p_reason, ''));
BEGIN
  IF p_actor IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.user_roles r
    WHERE r.user_id = p_actor AND r.role IN ('owner', 'support_admin')
  ) THEN
    RAISE EXCEPTION 'Owner or Support Admin authorization required';
  END IF;

  IF p_conversation_id IS NULL OR char_length(v_reason) NOT BETWEEN 1 AND 1000 THEN
    RAISE EXCEPTION 'A resolution reason between 1 and 1000 characters is required';
  END IF;

  SELECT c.resolved INTO v_resolved
  FROM public.support_conversations c
  WHERE c.id = p_conversation_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Support conversation not found';
  END IF;
  IF v_resolved IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'Support conversation is already resolved';
  END IF;

  UPDATE public.support_conversations
  SET resolved = true,
      resolved_at = now(),
      resolved_by = p_actor,
      resolution_reason = v_reason,
      updated_at = now()
  WHERE id = p_conversation_id;

  INSERT INTO public.admin_audit_log (
    actor_user_id, action_type, entity_type, entity_id, previous_value, new_value
  ) VALUES (
    p_actor, 'RUBI_SUPPORT_CONVERSATION_RESOLVED', 'support_conversation', p_conversation_id::text,
    jsonb_build_object('resolved', false),
    jsonb_build_object('resolved', true, 'reason_length', char_length(v_reason))
  );
END;
$rubi$;

REVOKE ALL ON FUNCTION public.rubi_assign_support_conversation(uuid, uuid, uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rubi_assign_support_conversation(uuid, uuid, uuid)
  TO service_role;

REVOKE ALL ON FUNCTION public.rubi_resolve_support_conversation(uuid, text, uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rubi_resolve_support_conversation(uuid, text, uuid)
  TO service_role;

COMMIT;
