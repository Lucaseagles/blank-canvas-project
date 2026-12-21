-- Extend favorites with an explicit RUBI Store identity without changing legacy rows.
BEGIN;

ALTER TABLE public.favorites
  ALTER COLUMN product_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS hub_product_id uuid;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'favorites_hub_product_id_fkey'
      AND conrelid = 'public.favorites'::regclass
  ) THEN
    ALTER TABLE public.favorites
      ADD CONSTRAINT favorites_hub_product_id_fkey
      FOREIGN KEY (hub_product_id) REFERENCES public.hub_products(id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'favorites_exactly_one_catalog_target'
      AND conrelid = 'public.favorites'::regclass
  ) THEN
    ALTER TABLE public.favorites
      ADD CONSTRAINT favorites_exactly_one_catalog_target
      CHECK (num_nonnulls(product_id, hub_product_id) = 1) NOT VALID;
    ALTER TABLE public.favorites
      VALIDATE CONSTRAINT favorites_exactly_one_catalog_target;
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_favorites_user_hub_product
  ON public.favorites(user_id, hub_product_id);

COMMENT ON COLUMN public.favorites.hub_product_id IS
  'RUBI Store favorite identity; never stores a products.id value.';

COMMIT;
