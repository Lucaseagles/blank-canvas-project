# Sprint 393 — Consumer commerce journey: current-main reconciliation

Date: 2026-12-16
Base: main after Sprint 385 PR #463 (commit 6aa1ec71efecb1607a3eea394dbe3247cdbbf785).
Scope: read-only reconciliation of the current implementation and the next safe implementation boundary. No production writes, migrations, new ledgers, or provider assumptions.

## 1. Current verified consumer surfaces

### Discovery feed and marketplace
- `/feed` is backed by `getPersonalizedFeed` and marketplace `products`; the Store is a distinct entry.
- `/search` and `/product/$slug` operate on marketplace `products`.
- Marketplace product details and outbound affiliate CTA are not RUBI Store orders or payment confirmations.

### Videos
- `/videos` calls `getVideos` and renders published videos.
- `src/lib/video.functions.ts` selects `video_products(... products(...))`; product associations are marketplace-only today.
- The admin video form options also select `products` only.
- The consumer CTA routes to `/product/$slug`, therefore to marketplace detail/affiliate journey.
- Do not treat this as a general video-to-any-catalog contract. A HUB product cannot be attached by guessing UUID equivalence.

### RUBI Store / HUB
- HUB Store and pre-checkout use `hub_products`.
- Availability and checkout readiness revalidate active product, active supplier, positive price, verified HTTPS checkout and approved host.
- Partner checkout remains fail-closed until provider attribution is independently verified; never silently fall back to direct Store checkout.

### Checkout intent and declaration
- The existing RPC migration records a server-owned checkout intent and an authenticated consumer self-declaration against `hub_products`.
- Declaration is idempotent per authenticated user/journey attempt and remains `awaiting_external_reconciliation` with `payment_status=unknown`.
- It is not an order, payment proof, confirmed sale or commission event.

### Consumer profile — Sprint 385 integrated
- PR #463 is integrated into main. It combines Premium 1 profile presentation and the Acompanhamento tab.
- The tab reads only the authenticated user's `purchase_declaration_submitted` events, latest first, capped at 50.
- It explicitly explains that a declaration/return does not confirm payment.
- Current UI shows date and origin, but not the associated HUB product title/image. The metadata contains `product_id`; the safe resolver must query only `hub_products`, never `products`, and must handle missing/deactivated/deleted products without breaking history.
- Superseded PRs #452 and #459 were closed without merging; #463 is the canonical implementation.

## 2. Canonical catalog boundary

| Surface | Canonical catalog | Current behavior |
|---|---|---|
| Marketplace feed/search/detail | `products` | Marketplace/affiliate journey |
| Legacy video-product association | `products` | Video CTA opens marketplace detail |
| RUBI Store/pre-checkout | `hub_products` | Supplier and verified checkout journey |
| Partner product grant | `hub_products` | Authorized HUB product scope |
| Purchase declaration | `hub_products` | `metadata.product_id` is HUB identity |

Never infer catalog identity from matching UUID, title, SKU, price or image. Keep typed source identity end-to-end.

## 3. Verified gaps and implementation order

1. Add HUB product context to consumer purchase follow-up, resolving declaration `metadata.product_id` only against `hub_products`, with safe fallback and no cross-user data.
2. Design a typed video-product association contract before enabling HUB products in videos. Preserve existing marketplace video associations and CTA behavior. Do not add duplicate association tables if an existing canonical structure can be safely extended; inspect migrations/schema first.
3. Extend admin video product selection only after the typed association contract is approved; show catalog source explicitly and route each CTA to the matching detail/checkout contract.
4. Decide whether consumer search remains scoped or becomes a visibly typed cross-catalog search. Do not merge `products` and `hub_products`.
5. Keep consent-governed telemetry and personalization behind the existing Sprint 391 purpose gates.
6. Provider order/payment evidence and partner attribution remain blocked until actual Kairos/Kaiross capabilities and evidence exist.
7. Cart/order/finance must use the approved canonical commerce spine; no analytics event or self-declaration may become a financial ledger.

## 4. Acceptance criteria for the next implementation
- Purchase follow-up resolves HUB product title and optional image using only HUB product IDs.
- Missing/unavailable product history remains visible with a neutral fallback.
- Query is scoped to the authenticated user's declaration rows; no partner/admin/private notes exposed.
- No marketplace lookup by HUB UUID and no UUID/title fuzzy matching.
- Video associations retain explicit catalog type and correct route; existing marketplace links do not regress.
- Partner checkout stays fail-closed without verified attribution.
- No new payment/order/commission state, duplicate catalog, duplicate ledger or production migration.
- Build, TypeScript, ESLint, Hub V1 QA, Sprint 33 QA and authenticated four-profile E2E pass on the same HEAD for runtime changes.
- Real products, supplier connectivity and provider checkout remain final homologation, not blockers for isolated code work.

## Out of scope
No production writes, production migrations, invented provider APIs/webhooks, payment confirmation, commission posting, supplier order or stock reservation.
