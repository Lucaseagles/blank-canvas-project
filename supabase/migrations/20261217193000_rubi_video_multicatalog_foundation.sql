-- Sprint 401: add typed video associations for marketplace and RUBI Store catalogs.
-- Existing rows remain marketplace_product; no records are copied or re-keyed.
begin;

alter table public.video_products
  add column source_kind text not null default 'marketplace_product',
  add column hub_product_id uuid references public.hub_products(id) on delete cascade;

alter table public.video_products
  alter column product_id drop not null;

alter table public.video_products
  add constraint video_products_exact_catalog_reference
  check (
    (source_kind = 'marketplace_product' and product_id is not null and hub_product_id is null)
    or
    (source_kind = 'hub_product' and product_id is null and hub_product_id is not null)
  );

alter table public.video_products
  add constraint video_products_source_kind_valid
  check (source_kind in ('marketplace_product', 'hub_product'));

-- Keep the legacy marketplace uniqueness constraint for compatibility.
-- These indexes add uniqueness for each explicitly typed catalog identity.
create unique index video_products_marketplace_identity
  on public.video_products(video_id, product_id)
  where source_kind = 'marketplace_product';

create unique index video_products_hub_identity
  on public.video_products(video_id, hub_product_id)
  where source_kind = 'hub_product';

create index video_products_hub_product_lookup
  on public.video_products(hub_product_id)
  where hub_product_id is not null;

comment on column public.video_products.source_kind is
  'Explicit catalog discriminator: marketplace_product or hub_product.';
comment on column public.video_products.hub_product_id is
  'Reference to public.hub_products; never compare this UUID to products.id.';
commit;
