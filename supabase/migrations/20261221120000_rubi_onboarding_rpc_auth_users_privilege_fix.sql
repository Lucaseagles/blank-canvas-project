-- RUBI onboarding: keep auth.users validation inside a narrowly callable definer RPC.
-- The server action verifies the caller's access token with Supabase Auth before
-- invoking this function. The function remains executable only by service_role;
-- browser roles receive no direct RPC access and no table-level auth.users grant.
BEGIN;

ALTER FUNCTION public.rubi_complete_commercial_onboarding(
  uuid,text,text,text,text,text,text,text,jsonb,uuid[]
) SECURITY DEFINER;

REVOKE ALL ON FUNCTION public.rubi_complete_commercial_onboarding(
  uuid,text,text,text,text,text,text,text,jsonb,uuid[]
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.rubi_complete_commercial_onboarding(
  uuid,text,text,text,text,text,text,text,jsonb,uuid[]
) TO service_role;

DO $$
DECLARE
  v_is_security_definer boolean;
BEGIN
  SELECT p.prosecdef
    INTO v_is_security_definer
    FROM pg_catalog.pg_proc p
   WHERE p.oid = 'public.rubi_complete_commercial_onboarding(uuid,text,text,text,text,text,text,text,jsonb,uuid[])'::regprocedure;

  IF v_is_security_definer IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'RUBI onboarding RPC must execute as its trusted function owner';
  END IF;

  IF has_function_privilege('anon',
      'public.rubi_complete_commercial_onboarding(uuid,text,text,text,text,text,text,text,jsonb,uuid[])',
      'EXECUTE')
     OR has_function_privilege('authenticated',
      'public.rubi_complete_commercial_onboarding(uuid,text,text,text,text,text,text,text,jsonb,uuid[])',
      'EXECUTE') THEN
    RAISE EXCEPTION 'Browser roles must not execute the RUBI onboarding RPC';
  END IF;

  IF NOT has_function_privilege('service_role',
      'public.rubi_complete_commercial_onboarding(uuid,text,text,text,text,text,text,text,jsonb,uuid[])',
      'EXECUTE') THEN
    RAISE EXCEPTION 'Trusted server role is missing RUBI onboarding RPC execution';
  END IF;
END
$$;

COMMIT;
