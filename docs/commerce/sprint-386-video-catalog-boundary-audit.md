# Sprint 386 — Video commerce: boundary between `products` and `hub_products`

Date: 2026-12-16  
Status: architecture audit / implementation gate  
Base inspected: `main` at `ccbeec8cc7bfd2dc4a0156db2fa396762d22e88a`

## Decision

Do not add product selection to the Partner Creator Studio until the product identity boundary is resolved in the video domain. The current video association model is marketplace-catalog-only, while partner product grants authorize HUB catalog products. A bare UUID is not a safe bridge between these catalogs.

This is a deliberate stop on implementation, not a rejection of the feature. It prevents the UI from offering products that cannot be correctly and securely associated with a published video.

## Verified current code/schema

1. `hub_partner_product_grants.product_id` references `public.hub_products(id)`. Grants are server-only and partner portal products are loaded from `hub_products` after checking the approved partner profile and active grant.
2. `video_products.product_id` references `public.products(id)`; the legacy `videos.product_id` also references `public.products(id)`.
3. `video.functions.ts` admin form options read `products`, and the video query joins `video_products -> products`.
4. `rubi_partner_creator_submissions` currently has no product identity field. Its Owner approval RPC creates a draft `videos` row with `product_id = null`.
5. The Creator Studio submission server verifies the partner profile and content ownership/URL, but does not accept a product ID or validate a partner product grant.
6. The migration `20261126130000_rubi_partner_creator_submissions.sql` exists in the repository. Its presence does not prove it is applied to production; the previous read-only production catalog inspection did not find the submissions table.
7. The previous read-only production inspection found no `videos` storage bucket and no video records. No production write, bucket creation, or migration was performed in this audit.

## Why a direct product selector would be unsafe

- Returning `hub_products` from the partner portal and writing that UUID into `video_products.product_id` would violate the foreign-key/catalog contract.
- Matching a HUB product to a marketplace product by UUID, title, image, price, or fuzzy similarity would invent an identity relationship.
- Showing all `products` in the Creator Studio would bypass the partner's approved `hub_partner_product_grants`.
- A client-supplied product ID is never authorization. The server must revalidate partner approval, active grant, product state, and catalog identity at submission and again at Owner approval/publication where appropriate.

## Required design before implementation

Choose and document one explicit, reversible association strategy after inspecting all current product journeys:

### Option A — Extend the video association contract to support typed catalog identities

Represent a video association with an explicit catalog discriminator and a catalog-specific foreign key, preserving existing marketplace rows and read behavior. HUB associations must point to `hub_products`; marketplace associations must point to `products`. Enforce exactly one valid target per association and retain ordering. Update public video reads and product detail surfaces to resolve the correct catalog type without mixing prices, checkout destinations, or grants.

This likely requires a carefully ordered migration and coordinated updates to admin video management, Creator Studio, consumer feed, product detail, and tests. Do not implement until migration history and production schema are reconciled.

### Option B — Reuse an already verified cross-catalog identity map

Only choose this if an existing canonical mapping is found and its ownership, uniqueness, lifecycle, and security rules are proven. No such mapping was found in this audit. Do not create a mapping from matching text or UUIDs.

## Required Creator Studio behavior after the contract is approved

- Partner sees only products currently granted to that approved partner.
- Product list is loaded server-side; no client-supplied grant list is trusted.
- Product selection may be optional for general creator content; if selected, it must use a typed catalog identity.
- Submission persists the typed identity with the private pending review.
- Owner approval revalidates current grant and product eligibility, creates a draft, and attaches the correct typed association atomically with the review/audit event.
- If grant was revoked or product is inactive, the review must not silently attach or publish it; return a clear review conflict.
- Partner submissions remain private before Owner review. Approval creates a draft, never auto-publishes.
- Do not create a duplicate catalog, commission ledger, partner grant table, or analytics ledger.

## Storage and production gates

- Keep the existing `videos` bucket name and private access model.
- Before provisioning, inspect every existing bucket, object policy, upload path, MIME/size limit, and signed URL lifetime. Avoid an upload request silently creating or changing production bucket configuration.
- Add a deterministic deployment/provisioning step only after production migration and Storage policy reconciliation is complete and explicitly authorized.
- Do not run migrations, create buckets, upload files, or write production data during this sprint audit.
- Synthetic tests may verify authorization and typed association behavior; real uploads and playback remain final homologation items.

## Acceptance criteria for the implementation PR

- [ ] A schema-level catalog discriminator and mutually exclusive foreign keys (or a verified existing identity map) prevent cross-catalog UUID confusion.
- [ ] Existing marketplace video associations continue to resolve unchanged.
- [ ] Partner selector returns only active, authorized HUB products, plus any explicitly supported marketplace grants if separately proven.
- [ ] Server rechecks partner approval, active grant, and product eligibility on submit and Owner approval.
- [ ] Approval creates draft + association + audit event atomically.
- [ ] Revoked grants and inactive products cannot be newly attached.
- [ ] Consumer feed, video page, product detail, and admin surfaces render both catalog types correctly.
- [ ] Unit/contract tests cover forged IDs, cross-catalog collisions, revoked grants, inactive products, duplicate association, review replay, and legacy marketplace rows.
- [ ] Build, TypeScript, ESLint, Hub V1 QA, Sprint 33 QA and authenticated four-profile E2E pass on the same HEAD.
- [ ] Production migration/bucket deployment remains separate and is not inferred from repository CI.

## Related existing assets to reuse

- `hub_partner_product_grants` — existing server-only partner authorization.
- `getMyPartnerPortal` — already returns only active granted HUB products.
- `videos` and `video_products` — existing video and legacy marketplace association model.
- `rubi_partner_creator_submissions` — private review queue.
- `rubi_review_partner_creator_submission` — Owner-only atomic review/draft/audit flow.
- Existing video feed, playback adapter, product detail, and admin video management.

## Scope boundaries

This audit does not change the production database, storage, video playback, checkout, attribution, sales, commissions, or partner grants. It records the exact blocker and acceptance contract so the next implementation does not merge the two catalogs or create a parallel system.
