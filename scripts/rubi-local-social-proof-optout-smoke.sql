\set ON_ERROR_STOP on
BEGIN;

-- Reuse disposable authenticated QA identities created by the four-profile harness.
INSERT INTO public.user_preferences(user_id, show_in_social_proof)
VALUES (:'consumer_id'::uuid, true), (:'merchant_id'::uuid, false)
ON CONFLICT (user_id) DO UPDATE
SET show_in_social_proof = EXCLUDED.show_in_social_proof;

-- A unique synthetic product UUID isolates this smoke from fixture/catalog activity.
INSERT INTO public.analytics_events(user_id, event_type, product_id, metadata, created_at)
VALUES
 (:'consumer_id'::uuid, 'PRODUCT_VIEW', '00000000-0000-4000-8000-000000000391'::uuid, '{"source":"social-proof-opt-in"}'::jsonb, now()),
 (:'consumer_id'::uuid, 'ADD_FAVORITE', '00000000-0000-4000-8000-000000000391'::uuid, '{"source":"social-proof-opt-in"}'::jsonb, now()),
 (:'merchant_id'::uuid, 'PRODUCT_VIEW', '00000000-0000-4000-8000-000000000391'::uuid, '{"source":"social-proof-opt-out"}'::jsonb, now()),
 (NULL, 'PRODUCT_VIEW', '00000000-0000-4000-8000-000000000391'::uuid, '{"source":"social-proof-anonymous"}'::jsonb, now());

DO $assert$
DECLARE
  counts record;
BEGIN
  SELECT * INTO counts
  FROM public.rubi_get_aggregated_social_proof_counts(
    '00000000-0000-4000-8000-000000000391'::uuid,
    now() - interval '5 minutes'
  );

  IF counts.views <> 1 THEN
    RAISE EXCEPTION 'expected exactly one opted-in view; got %', counts.views;
  END IF;
  IF counts.favorites <> 1 THEN
    RAISE EXCEPTION 'expected exactly one opted-in favorite; got %', counts.favorites;
  END IF;
  IF NOT has_function_privilege('service_role',
      'public.rubi_get_aggregated_social_proof_counts(uuid,timestamptz)', 'EXECUTE') THEN
    RAISE EXCEPTION 'service_role must execute aggregate Social Proof RPC';
  END IF;
  IF has_function_privilege('anon',
      'public.rubi_get_aggregated_social_proof_counts(uuid,timestamptz)', 'EXECUTE')
     OR has_function_privilege('authenticated',
      'public.rubi_get_aggregated_social_proof_counts(uuid,timestamptz)', 'EXECUTE') THEN
    RAISE EXCEPTION 'browser roles must not execute aggregate Social Proof RPC';
  END IF;
END
$assert$;

ROLLBACK;
