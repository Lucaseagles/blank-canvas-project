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


-- Sensitive account restrictions require a recorded operator justification.
DROP FUNCTION public.admin_set_profile_banned(uuid, boolean, uuid);

CREATE OR REPLACE FUNCTION public.admin_set_profile_banned(
  p_user_id uuid,
  p_banned boolean,
  p_reason text,
  p_actor uuid DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  old_value boolean;
  actor uuid := coalesce(auth.uid(), p_actor);
  actor_email text;
  normalized_reason text := btrim(coalesce(p_reason, ''));
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'owner') THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  IF p_user_id IS NULL OR char_length(normalized_reason) NOT BETWEEN 1 AND 1000 THEN
    RAISE EXCEPTION 'A reason between 1 and 1000 characters is required';
  END IF;

  SELECT is_banned
    INTO old_value
    FROM public.profiles
   WHERE user_id = p_user_id
   FOR UPDATE;
  IF old_value IS NULL THEN
    RETURN false;
  END IF;

  UPDATE public.profiles
     SET is_banned = p_banned,
         updated_at = now()
   WHERE user_id = p_user_id;

  SELECT email INTO actor_email FROM auth.users WHERE id = actor;
  INSERT INTO public.admin_audit_log (
    actor_user_id, actor_email, action_type, entity_type, entity_id, previous_value, new_value
  ) VALUES (
    actor,
    actor_email,
    'USER_BAN_STATUS_CHANGED',
    'profiles',
    p_user_id,
    jsonb_build_object('is_banned', old_value),
    jsonb_build_object('is_banned', p_banned, 'reason', normalized_reason)
  );
  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_set_profile_banned(uuid, boolean, text, uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_profile_banned(uuid, boolean, text, uuid)
  TO service_role;

COMMIT;
