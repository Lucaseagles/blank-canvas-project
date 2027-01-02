-- Copy 03/09 P09: human replies must refresh the canonical conversation activity.
-- Reuse the existing reply RPC and conversation row; do not add a parallel inbox.
BEGIN;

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

  -- The canonical inbox orders conversations by support_conversations.updated_at.
  -- Keep the parent activity timestamp in sync with the append-only human reply.
  UPDATE public.support_conversations
     SET updated_at = now()
   WHERE id = p_conversation_id;

  -- Keep the in-app inbox item in the same transaction as the human reply.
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

COMMIT;
