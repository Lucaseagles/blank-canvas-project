-- Tighten the server-recorded checkout-intent RPC to the authenticated identity only.
-- REVOKE from PUBLIC alone does not remove a direct grant to anon.
BEGIN;

REVOKE ALL ON FUNCTION public.rubi_record_checkout_intent(uuid,text)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rubi_record_checkout_intent(uuid,text)
  TO authenticated;

DO $$
BEGIN
  IF has_function_privilege('anon',
      'public.rubi_record_checkout_intent(uuid,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'anon must not execute checkout-intent RPC';
  END IF;
  IF NOT has_function_privilege('authenticated',
      'public.rubi_record_checkout_intent(uuid,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'authenticated lost checkout-intent RPC execution';
  END IF;
  IF NOT has_function_privilege('service_role',
      'public.rubi_record_checkout_intent(uuid,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'service_role lost checkout-intent RPC execution';
  END IF;
END
$$;

COMMENT ON FUNCTION public.rubi_record_checkout_intent(uuid,text) IS
  'Records a checkout intent for auth.uid(); executable by authenticated and service_role only, never anon or PUBLIC.';

COMMIT;
