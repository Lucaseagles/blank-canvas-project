-- Sprint 380: enforce the existing Social Proof opt-out at the
-- database read boundary for every public feed source.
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
  product_id uuid,
  badge_name text
)
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $function$
  SELECT eligible.event_id, eligible.event_type, eligible.created_at,
         eligible.metadata, eligible.product_id, eligible.badge_name
  FROM (
    SELECT e.id AS event_id, e.event_type, e.created_at, e.metadata,
           e.product_id, NULL::text AS badge_name
    FROM public.analytics_events AS e
    LEFT JOIN public.user_preferences AS preference
      ON preference.user_id = e.user_id
    WHERE e.user_id IS NOT NULL
      AND COALESCE(preference.show_in_social_proof, true)
      AND e.event_type = ANY(COALESCE(p_event_types, ARRAY[]::text[]))
      AND e.created_at >= p_since

    UNION ALL

    SELECT b.id AS event_id, 'BADGE_UNLOCKED'::text AS event_type,
           b.earned_at AS created_at, '{}'::jsonb AS metadata,
           NULL::uuid AS product_id, badge.name AS badge_name
    FROM public.user_badges AS b
    JOIN public.badges AS badge ON badge.id = b.badge_id
    LEFT JOIN public.user_preferences AS preference
      ON preference.user_id = b.user_id
    WHERE 'BADGE_UNLOCKED' = ANY(COALESCE(p_event_types, ARRAY[]::text[]))
      AND COALESCE(preference.show_in_social_proof, true)
      AND b.earned_at >= p_since

    UNION ALL

    SELECT re.id AS event_id, 'REFERRAL_ACTIVATED'::text AS event_type,
           re.created_at, '{}'::jsonb AS metadata,
           NULL::uuid AS product_id, NULL::text AS badge_name
    FROM public.referral_events AS re
    JOIN public.referrals AS referral ON referral.id = re.referral_id
    LEFT JOIN public.user_preferences AS invited_preference
      ON invited_preference.user_id = re.invited_user_id
    LEFT JOIN public.user_preferences AS referrer_preference
      ON referrer_preference.user_id = referral.referrer_user_id
    WHERE 'REFERRAL_ACTIVATED' = ANY(COALESCE(p_event_types, ARRAY[]::text[]))
      AND re.status = 'activated'
      AND re.invited_user_id IS NOT NULL
      AND COALESCE(invited_preference.show_in_social_proof, true)
      AND COALESCE(referrer_preference.show_in_social_proof, true)
      AND re.created_at >= p_since
  ) AS eligible
  ORDER BY eligible.created_at DESC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 100), 500));
$function$;

REVOKE ALL ON FUNCTION public.rubi_get_social_proof_events(timestamptz, text[], integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rubi_get_social_proof_events(timestamptz, text[], integer)
  TO service_role;

COMMENT ON FUNCTION public.rubi_get_social_proof_events(timestamptz, text[], integer) IS
  'Returns recent Social Proof events only for opted-in activity owners. Anonymous events and referrals without an invited account are excluded because no account preference can be verified.';
