# Sprint 386 — Video commerce: boundary between `products` and `hub_products`

Date: 2026-12-17  
Status: architecture audit reconciled with read-only production catalog evidence. No production mutation.

## 1. Decision

Do not add product selection to Partner Creator Studio until video association identity is explicitly typed. The current model has two independent catalogs:

- `video_products.product_id` and legacy `videos.product_id` reference `public.products(id)`.
- `hub_partner_product_grants.product_id` references `public.hub_products(id)`.

A UUID is not a cross-catalog identity. Never infer equivalence from matching UUID, title, SKU, image or price.

## 2. Current code evidence

1. `hub_partner_product_grants.product_id` authorizes HUB products. Grants are server-only and the partner portal loads active grants after checking approved partner status.
2. `video.functions.ts` admin form and video query currently resolve marketplace `products`.
3. `rubi_partner_creator_submissions` migration exists in the repository. Its Owner approval RPC inserts a draft `videos` row with `product_id = null`.
4. Creator Studio submission server currently validates partner profile and content ownership/URL, but does not accept a product ID or validate a product grant.
5. The merged consumer feed work (#467) combines content surfaces but does not remove the catalog boundary.

## 3. Read-only production evidence — 2026-12-17

The intended Supabase project was queried read-only. No migrations, writes, bucket creation or production configuration changes were performed.

### Tables and rows

- Present: `products`, `hub_products`, `videos`, `video_products`, `hub_partner_product_grants`.
- Not present in the inspected `public` schema: `rubi_partner_creator_submissions`.
- Current row counts: `videos = 0`, `video_products = 0`, `hub_partner_product_grants = 0`.

### Live foreign keys

- `video_products.product_id → products.id`.
- `videos.product_id → products.id`.
- `hub_partner_product_grants.product_id → hub_products.id`.

This confirms the separation at production schema level. The zero rows mean there is no production video/grant dataset to validate end-to-end yet; they do not mean the feature is operationally homologated.

### Migration drift

The live Supabase migration registry currently ends at `20261118001747`, while the repository contains later migration files, including the Creator Studio submissions migration dated `20261126130000` and December commerce changes. The production registry/schema must be reconciled with repository migration history before deploying any new migration. A migration file in GitHub is not evidence of production application.

## 4. Why a direct product selector is unsafe

- Writing a HUB product UUID into `video_products.product_id` violates its FK/catalog contract.
- Showing all `products` in Creator Studio bypasses `hub_partner_product_grants`.
- A client-supplied ID is not authorization.
- A pending submission must not become public or attach a product without current server-side grant validation.
- Product selection must be optional for general creator content; when selected, it must persist a typed identity.

## 5. Required implementation design

### Preferred design: typed association preserving legacy marketplace rows

Represent video-to-product association with explicit catalog discriminator and catalog-specific foreign keys, while retaining legacy marketplace compatibility. Enforce exactly one valid target per association and retain ordering.

Required coordinated changes:
- Existing admin video editor and read queries.
- Creator Studio submission payload and server validation.
- Owner review RPC: revalidate approved partner, active grant and product eligibility; atomically create draft + association + audit.
- Consumer video feed and product detail: resolve the correct catalog without mixing price, stock, destination or checkout.
- Generated Supabase types and all relevant contract tests.

Do not create a second catalog or duplicate grants. Reuse `hub_partner_product_grants` and existing Owner review/audit mechanisms.

### Reversible rollout

1. Reconcile production migration history and all schema differences.
2. Design migration that leaves existing marketplace rows valid and backfills explicit marketplace type only if required and proven safe.
3. Add typed read adapter with legacy marketplace fallback.
4. Add HUB association only for active, approved partner grants.
5. Update Creator Studio + Owner review atomically.
6. Update consumer/admin surfaces.
7. Test cross-catalog UUID collision, forged IDs, revoked grant, inactive product, duplicate link, review replay and legacy rows.
8. Deploy migration separately after explicit production readiness and migration review.

## 6. Storage and production gates

- Keep existing `videos` bucket name and private access model.
- Reconcile actual production Storage buckets, object policies, upload paths, MIME/size limits and signed URL lifetime before provisioning.
- Do not silently create or alter production bucket configuration.
- No production writes, uploads or migrations are part of this audit.
- Real media upload/playback on actual devices remains final homologation.

## 7. Acceptance criteria

- [x] Production FK confirms video associations use marketplace `products`.
- [x] Production FK confirms partner grants use HUB `hub_products`.
- [x] Current production row counts verified read-only: videos, video_products and grants are zero.
- [x] Production public schema does not currently contain `rubi_partner_creator_submissions`.
- [ ] Trace and reconcile repository-to-production migration drift before any deployment.
- [ ] Typed catalog association migration preserves legacy marketplace behavior.
- [ ] Partner sees only active HUB products granted to that approved partner.
- [ ] Submission and Owner approval revalidate grant/product eligibility server-side.
- [ ] Draft + typed association + audit event are atomic.
- [ ] Feed, video detail, product detail and admin render both types correctly.
- [ ] Build, TypeScript, ESLint, Hub V1 QA, Sprint 33 QA and authenticated four-profile E2E pass on same HEAD.
- [ ] Real storage upload/playback and hosted device homologation complete separately.

## 8. Explicit boundaries

No production migration, data write, bucket creation, video upload, external platform API, checkout, sale, commission or payout was performed. This is a verified implementation gate, not a delivered runtime feature.
