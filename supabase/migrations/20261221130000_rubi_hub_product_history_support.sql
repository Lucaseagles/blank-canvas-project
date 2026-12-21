-- Keep RUBI Store history separate from the legacy marketplace catalog.
-- Product views remain immutable analytics; this table only stores per-user hide state.
BEGIN;

ALTER TABLE public.hidden_from_recently_viewed
  ADD COLUMN IF NOT EXISTS hub_product_id uuid;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'hidden_from_recently_viewed_hub_product_id_fkey'
      AND conrelid = 'public.hidden_from_recently_viewed'::regclass
  ) THEN
    ALTER TABLE public.hidden_from_recently_viewed
      ADD CONSTRAINT hidden_from_recently_viewed_hub_product_id_fkey
      FOREIGN KEY (hub_product_id) REFERENCES public.hub_products(id) ON DELETE CASCADE;
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'hidden_from_recently_viewed_exactly_one_target'
      AND conrelid = 'public.hidden_from_recently_viewed'::regclass
  ) THEN
    ALTER TABLE public.hidden_from_recently_viewed
      ADD CONSTRAINT hidden_from_recently_viewed_exactly_one_target
      CHECK (num_nonnulls(product_id, hub_product_id, video_id) = 1) NOT VALID;
    ALTER TABLE public.hidden_from_recently_viewed
      VALIDATE CONSTRAINT hidden_from_recently_viewed_exactly_one_target;
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS idx_hidden_recent_hub_product
  ON public.hidden_from_recently_viewed(user_id, hub_product_id)
  WHERE hub_product_id IS NOT NULL;

-- A normal UNIQUE index is required for PostgREST's onConflict inference.
-- NULL values remain distinct, preserving legacy product/video rows.
CREATE UNIQUE INDEX IF NOT EXISTS uq_hidden_recent_hub_product
  ON public.hidden_from_recently_viewed(user_id, hub_product_id);

COMMENT ON COLUMN public.hidden_from_recently_viewed.hub_product_id IS
  'RUBI Store product hidden from the current user history; distinct from products.id.';

COMMIT;
