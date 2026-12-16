# Sprint 383 — payment evidence rebuild and readiness audit

Date: 2026-12-15
Repository: `Lucaseagles/blank-canvas-project`
Base: `main` at `8c16189019981d03f542b7eda9875fdc582d63fd`
Classification: implementation preparation; no production migration or write.

## Executive decision

The original Sprint 382 prompt was detailed and covered database, server operations, UI, security, tests, gates, scoring and rollback. It is **not accurate to mark Sprint 382 fully delivered**. The later architecture decision superseded its cart-centric implementation: V1 is one product → one pre-checkout intent → one external checkout journey. RUBI is not the payment gateway. A generic multi-product cart/order flow is not the approved V1 path.

Sprint 383 keeps the original business objective—only verified evidence can confirm payment—but must be built against the revised single-product journey. The prior Cloud workflow/replay path is not a prerequisite for drafting code or running independent tests; however, no production migration can be applied until the complete migration chain is reconciled and approved.

## Verified S382 state on current main

- The file `supabase/migrations/20261211120000_rubi_commerce_spine.sql` exists on main. Its path history shows commit `977320037c28e2dbfca8785f7e9f2f379347c3a6`, which is the base commit used by PR #442.
- The migration creates `rubi_carts`, `rubi_cart_items`, `rubi_orders`, `rubi_order_items` and append-only `rubi_order_events`.
- Catalog identity is separated by `source_kind` and exactly one catalog FK. Money is stored in minor units. Orders have user_id NOT NULL and therefore are not anonymous-ready.
- The migration's order status constraint contains `draft`, `pending_payment`, `redirected`, `cancelled`, `expired`. It does not contain `paid`, `fulfilled` or `refunded`.
- The migration contains RLS read policies and service-role grants, but does not itself define the complete server-side order-transition RPC/state machine or a test proving the paid transition is impossible through every path.
- PR #442 (S382 PR A) is closed and unmerged. Its own description says the cart-oriented design must be reviewed/refactored to the single-product pre-checkout intent model before merge.
- PR #443 (S382 PR B) is closed and unmerged. Its own description says its cart-oriented server functions and atomic order RPC do not implement the approved product pre-checkout/partner lifecycle and must be refactored.
- No integrated S382 PR C/order UI was found in the current main tree. The current tree does not expose a completed consumer order-history/checkout-order UI.
- PR #448 is an architecture/documentation consolidation only. Its body explicitly says the consumer declaration, Meus pedidos and import workflow are not all implemented.
- Current `rubi-precheckout.functions.ts` validates active product/supplier, price-positive state, approved HTTPS checkout and partner eligibility; it returns readiness/destination. It explicitly does not create an order or confirm payment.
- Production read-only reconciliation recorded 219 applied migrations, latest `20261118001747`, and 60 repository migrations after that production head. The commerce-spine migration is absent from production. No production migration/write is authorized here.

## Reusable existing reconciliation pattern

The current manual partner reconciliation path uses:
- `requireOwnerRole` in the server function;
- `rubi_reconcile_partner_sale_audited` as a SECURITY INVOKER RPC;
- an atomic insert into the existing `hub_partner_confirmed_sales` source plus `admin_audit_log`;
- duplicate prevention through the existing unique source/external-order reference.

Important boundary: that RPC creates a **partner confirmed sale and commission basis**. It must not be reused to mark a RUBI order paid, and this sprint must not create another commission/payout/financial ledger. Reuse only its authorization, transaction, idempotency and audit design patterns.

## Feature flag finding

`src/lib/featureFlags.ts` currently has a finite key union and fallback values set to true for its existing keys. A new payment-evidence capability must not inherit a true fallback. Its new flag must fail closed (default false) and be checked server-side as well as reflected in UI.

## Sprint 383 execution strategy

### PR A — evidence foundation (may proceed without provider sample)

- First settle the canonical single-product intent/order identity so evidence can be linked without depending on the rejected generic cart flow.
- Add payment-evidence records with nullable order link, provider identity, provider transaction reference, amount in minor units, currency, provider-reported status/time, provenance, payload hash, import-batch reference and review state.
- Enforce provider + provider transaction uniqueness and append-only/audited review decisions.
- Only the single Shadow Master may approve/reject/flag evidence.
- Implement a server-only payment confirmation operation that requires approved evidence linked to the exact order and exact total/currency. A mismatch must be flagged and must never confirm payment.
- Implement an audited refund/reversal path tied to evidence; never erase original evidence.
- Prove no redirect, return URL, customer declaration, synthetic fixture or unapproved evidence can confirm payment.
- Keep new capability behind a dedicated fail-closed feature flag.
- Run isolated PostgreSQL tests for RLS/grants, duplicates, concurrency, idempotency, mismatch, unauthorized approval, no-evidence payment, rollback and forward repair.

### PR B — provider report importer (blocked pending real sample)

Do not implement a provider-specific parser, column mapping, status semantics, webhook or API until the Owner supplies an anonymized real export and official documentation. The provider's correct legal/product name must also be confirmed. Until then, only define a provider-neutral adapter contract if it does not invent fields or claim an operational importer.

### PR C — Owner review and consumer status

- Owner review queue for pending, divergent, approved, rejected and flagged evidence.
- Consumer-facing status must distinguish waiting for verification from confirmed payment.
- No consumer-facing paid state until the server-side approved-evidence transaction succeeds.
- E2E role isolation for consumer, merchant, partner and the single Shadow Master.
- No partner access to global evidence or other consumers' private data.

## Non-negotiable boundaries

- No production migrations or writes.
- Do not treat the external redirect, return URL, UTM, visit, or customer declaration as payment evidence.
- Do not assume Kairos/Kaiross API, webhook, report format, columns or automatic delivery.
- Synthetic fixtures must be labelled SYNTHETIC and are test-only.
- Do not duplicate commission, payout, finance or acquisition ledgers.
- Preserve `hub_products ≠ products`, acquisition ≠ sale, first-touch 90 days and one Shadow Master.
- Keep V1 score at 39/48 until a real order is paid with real approved evidence.
- The 60-migration production gap remains a separate release/deployment gate; do not let the blocked historical replay workflow silently authorize a production shortcut.

## Owner inputs still required

1. An anonymized real provider report and official documentation for PR B.
2. Confirmation of the provider's correct name.
3. Confirmation that manual report reconciliation is accepted as evidence.
4. Explicit authorization before any production deployment/migration (not requested or performed in this sprint).

## Release decision

This audit is not a release approval. S382 is **partially present in repository main but not fully delivered under the revised architecture**. Sprint 383 can proceed with PR A and PR C after the canonical single-product intent boundary and fail-closed server-side state transition are implemented and tested. PR B remains blocked until real provider materials arrive.


## Explicit RUBI control boundary — confirmed 2026-12-15

RUBI's technical control ends at its own pre-checkout and resumes only for the parts of the return journey that RUBI can observe and safely associate. The external provider owns the checkout session, payment instrument, gateway authorization, capture, settlement, provider-side refunds and the financial facts it reports. A browser returning to RUBI is not a provider callback and is not proof of payment.

### Implement now (RUBI-controlled)

- Preserve the existing one-HUB-product pre-checkout validation and outbound redirect.
- Create/reuse a stable, idempotent RUBI journey/attempt reference before redirect, without claiming it is the provider's order or transaction ID.
- Preserve first-touch partner/UTM context and the available authenticated or privacy-safe return recognition context; keep the 90-day acquisition rule separate from technical browser-storage TTL.
- Record outbound attempt and observed return as journey events in the existing analytics/event source. Label them as observations, not checkout success or payment.
- Allow the consumer to declare that they believe they completed a purchase, clearly labelled **self-declared / awaiting external reconciliation**. The declaration is not payment evidence and cannot change financial status.
- Provide an Owner workflow to associate a later, genuinely received provider-report row with a RUBI journey/order-intent only when the report contains enough reliable identifiers. Unmatched/ambiguous rows stay unmatched.

### Implement only after external material exists

- Provider-specific import, parsing, field mapping, status interpretation, transaction deduplication and amount/currency normalization require the actual provider export plus official documentation. Do not guess decimal precision, currency codes, status meanings, transaction identifiers or whether a report represents authorization, capture, refund or settlement.
- A report row may be stored as externally reported evidence, preserving its original values/provenance. RUBI may compare amount/currency only after their semantics and representation are documented. RUBI must not convert currencies, calculate exchange rates, infer fees, split payouts or claim settlement unless the source explicitly supplies the relevant facts.
- Manual Owner review can record a decision about supplied evidence; the act of manually typing a value or approving a customer declaration does not create independent provider evidence.
- Any consumer-facing **payment confirmed** state remains blocked until a real external record with documented semantics is matched and approved through the audited server-side process.

### Explicitly out of scope / do not build from the prompts

- RUBI checkout, payment gateway, card/bank handling, payment authorization/capture, real-time payment confirmation, provider webhook/API, automatic provider report delivery, currency conversion, fee calculation, split payment, payout, settlement and provider-side refund execution.
- A guessed Kairos/Kaiross API, report schema, CSV/XLSX format, transaction ID or status mapping.
- Any path that treats redirect, return, visit, UTM, partner attribution, customer declaration, synthetic fixture or a manually invented row as proof of payment.
- A parallel generic multi-product cart or duplicated order, financial, commission, acquisition or analytics ledger.

The correct outcome is a trustworthy **journey + attribution + external-reconciliation** system, not a payment processor. When provider evidence is unavailable, RUBI should show the honest state (for example, awaiting external reconciliation) rather than fabricate certainty.
