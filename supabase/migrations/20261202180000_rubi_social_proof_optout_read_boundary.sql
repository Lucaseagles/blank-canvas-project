-- Sprint 380: make the existing Social Proof opt-out effective at the
-- database read boundary. Anonymous events have no account preference and
-- are excluded rather than being shared without an attributable choice.
ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS show_in_social_proof boolean NOT NULL DEFAULT true;

COMMENT ON COLUMN public.user_preferences.show_in_social_proof IS
  'Controls whether this authenticated user activity may appear in public Social Proof pop-ups.';

CREATE OR REPLACE FUNCTION public.rubi_get_social_proof_events(
  p_since timestamptz,
  p_event_types text[],
  p_limit integer DEFAULT 100
)
RETURNS TABLE (
  event_id uuid,
  event_type text,
  created_at timestamptz,
  metadata jsonb,
  product_id uuid
)
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $function$
  SELECT e.id, e.event_type, e.created_at, e.metadata, e.product_id
  FROM public.analytics_events AS e
  LEFT JOIN public.user_preferences AS preference
    ON preference.user_id = e.user_id
  WHERE e.user_id IS NOT NULL
    AND COALESCE(preference.show_in_social_proof, true)
    AND e.event_type = ANY(COALESCE(p_event_types, ARRAY[]::text[]))
    AND e.created_at >= p_since
  ORDER BY e.created_at DESC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 100), 500));
$function$;

REVOKE ALL ON FUNCTION public.rubi_get_social_proof_events(timestamptz, text[], integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rubi_get_social_proof_events(timestamptz, text[], integer)
  TO service_role;

COMMENT ON FUNCTION public.rubi_get_social_proof_events(timestamptz, text[], integer) IS
  'Returns sanitized recent Social Proof events only for account holders who have not opted out; anonymous events are excluded.';
