-- Copy 03/09 P07: expose Auth email-confirmation state to the Owner-only admin user list.
-- Replace the existing canonical RPC rather than introducing a parallel user-list endpoint.
BEGIN;

DROP FUNCTION public.admin_list_users(integer, integer, text, boolean);

CREATE OR REPLACE FUNCTION public.admin_list_users(
  p_limit integer DEFAULT 25,
  p_offset integer DEFAULT 0,
  p_search text DEFAULT NULL,
  p_banned boolean DEFAULT NULL
)
RETURNS TABLE(
  user_id uuid,
  email text,
  email_confirmed_at timestamptz,
  display_name text,
  role text,
  created_at timestamptz,
  total_referrals integer,
  current_tier_id uuid,
  is_banned boolean
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'owner') THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  RETURN QUERY
  SELECT
    p.user_id,
    u.email::text,
    u.email_confirmed_at,
    p.display_name,
    coalesce(ur.role::text, p.role::text, 'user'),
    p.created_at,
    p.total_referrals,
    p.current_tier_id,
    p.is_banned
  FROM public.profiles AS p
  JOIN auth.users AS u ON u.id = p.user_id
  LEFT JOIN LATERAL (
    SELECT r.role
    FROM public.user_roles AS r
    WHERE r.user_id = p.user_id
    ORDER BY CASE WHEN r.role = 'owner' THEN 0 ELSE 1 END
    LIMIT 1
  ) AS ur ON true
  WHERE (p_search IS NULL OR u.email ILIKE '%' || p_search || '%' OR p.display_name ILIKE '%' || p_search || '%')
    AND (p_banned IS NULL OR p.is_banned = p_banned)
  ORDER BY p.created_at DESC NULLS LAST
  LIMIT greatest(1, least(p_limit, 100))
  OFFSET greatest(0, p_offset);
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_list_users(integer, integer, text, boolean)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_users(integer, integer, text, boolean)
  TO service_role;

COMMIT;
