-- Copy 2 / Pilar 04: optional, audited expiry for existing RUBI product Stories.
-- Existing Stories remain non-expiring (NULL) until an Owner explicitly sets an expiry.
BEGIN;

ALTER TABLE public.rubi_product_stories
  ADD COLUMN IF NOT EXISTS expires_at timestamptz;

CREATE INDEX IF NOT EXISTS rubi_product_stories_public_expiry_idx
  ON public.rubi_product_stories (expires_at)
  WHERE status = 'approved' AND expires_at IS NOT NULL;

CREATE OR REPLACE FUNCTION public.rubi_set_story_expiry_audited(
  p_story_id uuid,
  p_product_id uuid,
  p_expected_revision integer,
  p_expires_at timestamptz,
  p_actor uuid
)
RETURNS TABLE(new_revision integer)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  story public.rubi_product_stories%rowtype;
  next_revision integer;
BEGIN
  IF p_actor IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = p_actor AND role = 'owner'
  ) THEN
    RAISE EXCEPTION 'Owner required';
  END IF;

  IF p_expires_at IS NOT NULL AND p_expires_at <= clock_timestamp() THEN
    RAISE EXCEPTION 'Story expiry must be in the future';
  END IF;

  SELECT * INTO story
  FROM public.rubi_product_stories
  WHERE id = p_story_id AND product_id = p_product_id
  FOR UPDATE;

  IF NOT FOUND OR story.revision IS DISTINCT FROM p_expected_revision THEN
    RAISE EXCEPTION 'Story changed; reload before changing expiry';
  END IF;

  next_revision := story.revision + 1;
  UPDATE public.rubi_product_stories
  SET expires_at = p_expires_at,
      revision = next_revision,
      updated_at = clock_timestamp()
  WHERE id = story.id AND revision = story.revision;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Concurrent Story expiry conflict';
  END IF;

  INSERT INTO public.admin_audit_log (
    actor_user_id, actor_email, action_type, entity_type, entity_id,
    previous_value, new_value
  ) VALUES (
    p_actor, NULL,
    CASE WHEN p_expires_at IS NULL THEN 'RUBI_STORY_EXPIRY_CLEARED' ELSE 'RUBI_STORY_EXPIRY_SET' END,
    'rubi_product_story', story.id::text,
    jsonb_build_object('expires_at', story.expires_at, 'revision', story.revision),
    jsonb_build_object('expires_at', p_expires_at, 'revision', next_revision, 'product_id', p_product_id)
  );

  RETURN QUERY SELECT next_revision;
END;
$function$;

REVOKE ALL ON FUNCTION public.rubi_set_story_expiry_audited(uuid, uuid, integer, timestamptz, uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rubi_set_story_expiry_audited(uuid, uuid, integer, timestamptz, uuid)
  TO service_role;

COMMENT ON COLUMN public.rubi_product_stories.expires_at IS
  'Optional Owner-controlled Story expiry. NULL preserves existing evergreen behavior; expired approved Stories are never served publicly.';

COMMIT;
