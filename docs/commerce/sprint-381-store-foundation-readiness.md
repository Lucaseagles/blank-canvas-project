# Sprint 381 — RUBI Store foundation readiness and integration plan

Status: implementation-ready design consolidation; no schema change or production write. This document consolidates Sprint 263 baseline, Sprint 266 cart/order contract and Sprint 256 commerce observability. It does not supersede their historical evidence.

## Executive decision

The next functional milestone is the first-party RUBI/supplier cart-to-order journey. Do not implement a generic cart that combines supplier checkout and marketplace affiliate products. Do not create the cart/order migration until migration-history reconciliation and a disposable PostgreSQL 17.6 rehearsal are accepted.

The product goal is broader than a cart: RUBI Store is the shared supply/catalog source for consumer discovery, partner storefronts/campaigns, merchant workflows and Shadow Master distribution. The intelligence layer ranks and routes offers using permitted, quality-labelled signals; it is not financial truth.

## Verified baseline and boundaries

- `hub_products` + `hub_suppliers`: RUBI/supplier catalog.
- `products` + `marketplaces`: marketplace/affiliate catalog.
- `rubi-precheckout.functions.ts`: server-side readiness and approved HTTPS redirect; not an order and not payment evidence.
- `hub_partner_referral_links`, `hub_partner_referral_visits`: partner traffic/referral evidence.
- `hub_partner_confirmed_sales`: existing evidence-backed partner-sale source. Preserve it; do not clone commissions into a new generic sales table.
- `hub_partner_customer_acquisitions` is a separate acquisition/first-touch record, not an order, sale or commission.
- No persistent first-party cart/order/session tables or order-creation RPC were found in the production catalog audit.
- No official Kairos/Kaiross API or verified webhook contract is established in the current evidence. External checkout remains redirect/report/manual-review until proven otherwise.

## Channel contract

| Channel | Catalog identity | RUBI responsibility | What RUBI must not claim |
|---|---|---|---|
| RUBI/supplier store | `hub_product + UUID` | Cart intent, price revalidation, order snapshot, outbound checkout, evidence/reconciliation | Redirect means paid |
| Marketplace affiliate | `marketplace_product + UUID` | Discovery, outbound attribution, report/evidence tracking | Marketplace cart/order is controlled by RUBI |
| Partner referral | Eligible link + agreement + grant | Preserve first/last touch, scope dashboards, reconcile verified sales | Click/cart/return means commission |
| Merchant/B2B | Existing merchant/catalog/quote domain | Reuse approved catalog and commercial workflow | Consumer retail price is supplier cost or B2B price |

## Proposed first-party persistence boundary

Reuse the previously specified model; do not introduce parallel variants:

- `rubi_carts`: owner or protected anonymous session, status, currency, revision.
- `rubi_cart_items`: `catalog_type + product_id`, bounded quantity, display snapshot.
- `rubi_orders`: canonical order, owner/session, source/channel/status/currency, totals and attribution snapshots.
- `rubi_order_items`: immutable item/price/product snapshots.
- `rubi_order_events`: append-only events with actor, source, evidence reference and idempotency key.
- `rubi_external_order_refs`: provider/marketplace external reference and verification state.

No payment-confirmed or settled status on order creation. No client-authoritative user ID, price, subtotal, supplier cost, commission, or payment status. Re-read active state and retail price on the server at every mutation/review. Use transaction locks/revision and atomic idempotent cart conversion. Price changes produce a review conflict, never silent repricing.

## Intelligence and connectivity contract

The algorithm consumes versioned, permission-appropriate signals and labels outputs:
- **Observed:** impressions, views, searches, favorites, cart mutations, checkout intent, redirects.
- **Estimated:** propensity, likely interest, predicted conversion, abandoned-cart opportunity.
- **Confirmed:** order references validated by trusted evidence, payment/settlement, refunds and commissions after authorized reconciliation.

Only permitted events may influence personalization. Keep operational security, audit, transaction processing and essential app functions separate from optional behavioral analytics. Do not use click, dwell time, redirect, recommendation response, customer claim or return URL as purchase truth. Do not generate fake urgency, fake social proof or synthetic sales.

## Shared ecosystem surfaces

- **Consumer:** discover relevant offers, understand channel/destination, own cart/order status, transparent pending/confirmed language.
- **Partner:** approved product grants, eligible storefront/campaign offers, own visits and verified sales, agreement-snapshotted commissions and payout history.
- **Merchant/logistics:** authorized catalog/availability/quotes/order fulfillment views; never expose other merchants' commercial data.
- **Shadow Master:** global catalog governance, offer distribution, supplier/merchant approvals, evidence review, reconciliation, audit and ecosystem health.
- **Intelligence core:** product identity, consent/purpose, attribution, cart/order state, evidence quality, ranking and feedback loops shared by all surfaces.

All surfaces must call shared domain services and policy checks; avoid separate per-role copies of cart, attribution or finance logic. Role-specific UI does not imply duplicated business rules.

## Release gates — strict order

1. Finish #426 migration history/content/provenance reconciliation and classify each candidate as applied/equivalent/pending/blocked.
2. Reproduce the approved production-compatible baseline and full candidate migration chain in disposable PostgreSQL 17.6.
3. Validate schema, constraints, indexes, triggers, RPC signatures, RLS, grants, SECURITY DEFINER, search_path, idempotency, rollback/forward repair and app callers.
4. Obtain explicit authorization before any production migration. No repair/replay/db push before approval.
5. Implement cart/order schema and server functions in a child PR with role-isolation, concurrency, stale-price, idempotency and immutable snapshot tests.
6. Connect order references to existing partner attribution and confirmed-sale records without double counting. Payment remains pending until verified evidence.
7. Add audited manual/report import for external providers until an official integration is proven.
8. Build role-scoped dashboards and algorithm projections from the canonical sources; each metric drills down to evidence.

## Acceptance checklist for the next functional milestone

- [ ] Same UUID in `hub_products` and `products` remains two distinct catalog items.
- [ ] Consumer A cannot read/mutate consumer B cart/order.
- [ ] Anonymous session cannot be claimed by changing a client-supplied user ID.
- [ ] Inactive supplier/product or unapproved HTTPS destination is rejected.
- [ ] Client price, cost, totals and payment status are ignored.
- [ ] Stale price requires customer review.
- [ ] Concurrent cart updates/checkout do not lose updates or create duplicate orders.
- [ ] Repeated idempotency key returns original result without duplicate event.
- [ ] Cart changes cannot mutate immutable order item snapshots.
- [ ] Partner attribution is preserved without commission before confirmed sale evidence.
- [ ] Marketplace outbound item cannot become supplier order.
- [ ] Redirect/order creation never marks payment received.
- [ ] Shadow Master-only evidence and global finance remain inaccessible to other roles.

## Current release posture

- Production: read-only; no new migration applied.
- Cart/order schema: design exists, implementation remains blocked by migration reconciliation gate.
- Legacy partner sale/payout: preserve existing objects and RPCs.
- Canonical finance subledger: distinct capability; do not duplicate legacy payout.
- V1 matrix: baseline 39/48 (81.3%); this design document adds no coverage point.
