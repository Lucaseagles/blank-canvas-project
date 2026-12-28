-- Copy 2/9: enforce the existing Social Proof opt-out for aggregate product counters.
-- Server-only RPC: browser roles never query analytics_events for public counters.
CREATE OR REPLACE FUNCTION public.rubi_get_aggregated_social_proof_counts(
  p_product_id uuid,
  p_since timestamptz
)
RETURNS TABLE (views bigint, favorites bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT
    count(*) FILTER (WHERE e.event_type = 'PRODUCT_VIEW') AS views,
    count(*) FILTER (WHERE e.event_type = 'ADD_FAVORITE') AS favorites
  FROM public.analytics_events AS e
  LEFT JOIN public.user_preferences AS preference ON preference.user_id = e.user_id
  WHERE e.user_id IS NOT NULL
    AND COALESCE(preference.show_in_social_proof, true)
    AND e.product_id = p_product_id
    AND e.created_at >= p_since
    AND e.event_type IN ('PRODUCT_VIEW', 'ADD_FAVORITE');
$function$;

REVOKE ALL ON FUNCTION public.rubi_get_aggregated_social_proof_counts(uuid, timestamptz)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rubi_get_aggregated_social_proof_counts(uuid, timestamptz)
  TO service_role;

COMMENT ON FUNCTION public.rubi_get_aggregated_social_proof_counts(uuid, timestamptz) IS
  'Returns anonymous aggregate counts only for authenticated users who allow Social Proof; excludes anonymous events and is executable only by service_role.';
