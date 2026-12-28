\set ON_ERROR_STOP on
BEGIN;

-- Preserve the existing public-event boundary regression.
INSERT INTO public.user_preferences(user_id, show_in_social_proof)
VALUES (:'consumer_id'::uuid, true), (:'merchant_id'::uuid, false)
ON CONFLICT (user_id) DO UPDATE
SET show_in_social_proof = EXCLUDED.show_in_social_proof;

INSERT INTO public.analytics_events(user_id, event_type, metadata, created_at)
VALUES
 (:'consumer_id'::uuid, 'PRODUCT_VIEW', '{"product_id":"social-proof-opt-in"}'::jsonb, now()),
 (:'merchant_id'::uuid, 'PRODUCT_VIEW', '{"product_id":"social-proof-opt-out"}'::jsonb, now()),
 (NULL, 'PRODUCT_VIEW', '{"product_id":"social-proof-anonymous"}'::jsonb, now());

DO $event_assert$
DECLARE
  visible_count integer;
  visible_opt_in integer;
  visible_opt_out integer;
  visible_anonymous integer;
BEGIN
  SELECT count(*),
         count(*) FILTER (WHERE metadata->>'product_id' = 'social-proof-opt-in'),
         count(*) FILTER (WHERE metadata->>'product_id' = 'social-proof-opt-out'),
         count(*) FILTER (WHERE metadata->>'product_id' = 'social-proof-anonymous')
  INTO visible_count, visible_opt_in, visible_opt_out, visible_anonymous
  FROM public.rubi_get_social_proof_events(
    now() - interval '5 minutes', ARRAY['PRODUCT_VIEW']::text[], 100
  );

  IF visible_opt_in <> 1 THEN
    RAISE EXCEPTION 'opt-in event should be eligible; got %', visible_opt_in;
  END IF;
  IF visible_opt_out <> 0 THEN
    RAISE EXCEPTION 'opt-out event leaked into public Social Proof';
  END IF;
  IF visible_anonymous <> 0 THEN
    RAISE EXCEPTION 'anonymous event without an account preference must be excluded';
  END IF;
  IF visible_count <> 1 THEN
    RAISE EXCEPTION 'unexpected public Social Proof event count: %', visible_count;
  END IF;
  IF NOT has_function_privilege('service_role',
      'public.rubi_get_social_proof_events(timestamptz,text[],integer)', 'EXECUTE') THEN
    RAISE EXCEPTION 'service_role must execute the Social Proof read function';
  END IF;
  IF has_function_privilege('anon',
      'public.rubi_get_social_proof_events(timestamptz,text[],integer)', 'EXECUTE')
     OR has_function_privilege('authenticated',
      'public.rubi_get_social_proof_events(timestamptz,text[],integer)', 'EXECUTE') THEN
    RAISE EXCEPTION 'public/browser roles must not execute the server-only read function';
  END IF;
END
$event_assert$;

-- Exercise aggregate counters with a distinct product UUID and direct product_id.
INSERT INTO public.analytics_events(user_id, event_type, product_id, metadata, created_at)
VALUES
 (:'consumer_id'::uuid, 'PRODUCT_VIEW', '00000000-0000-4000-8000-000000000391'::uuid, '{"source":"social-proof-opt-in"}'::jsonb, now()),
 (:'consumer_id'::uuid, 'ADD_FAVORITE', '00000000-0000-4000-8000-000000000391'::uuid, '{"source":"social-proof-opt-in"}'::jsonb, now()),
 (:'merchant_id'::uuid, 'PRODUCT_VIEW', '00000000-0000-4000-8000-000000000391'::uuid, '{"source":"social-proof-opt-out"}'::jsonb, now()),
 (NULL, 'PRODUCT_VIEW', '00000000-0000-4000-8000-000000000391'::uuid, '{"source":"social-proof-anonymous"}'::jsonb, now());

DO $aggregate_assert$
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
$aggregate_assert$;

ROLLBACK;
