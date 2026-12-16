# Sprint 382/383 — upgrade map and no-duplication plan

Date: 2026-12-15
Repository: `Lucaseagles/blank-canvas-project`
Target branch: `sprint/383-payment-evidence-rebuild`
Base main inspected: `8c16189019981d03f542b7eda9875fdc582d63fd`
Classification: audit and implementation plan; no production migration or write.

## Executive decision

Treat the Claude Sprint 382 and Sprint 383 prompts as upgrades to the existing sprint work, not as new parallel products. Reuse the integrated architecture, code, event source, partner attribution and audited manual reconciliation. Implement only proven gaps.

The approved V1 commercial path remains:

`one HUB product → existing RUBI pre-checkout → one external provider checkout`.

Do not expose the generic multi-item cart as the V1 Kairos checkout. Do not create a second checkout, order ledger, analytics ledger, acquisition table, partner-sales ledger, commission ledger or payout ledger.

## Existing work — keep and reuse

| Existing work | Current verified state | Upgrade action |
|---|---|---|
| S382 PR A / #442 | Closed, unmerged. Its additive commerce-spine migration is present on main, but the PR explicitly says the cart-centric release design needs redesign. | Do not recreate its tables. Do not treat it as approved V1 checkout. Reconcile whether any compatible order/event structure can be retained or extended after migration review. |
| S382 PR B / #443 | Closed, unmerged. Cart-oriented server functions/RPC were explicitly marked incompatible with the approved one-product journey. | Do not copy these functions. Reuse only compatible validation/idempotency/audit patterns after source inspection. |
| S382 PR C | No completed order-history/checkout-order UI was verified in the inspected main tree. | Build only the missing consumer/Owner UI after its persistence contract is established. |
| S383 architecture / #448 | Merged documentation contract. It defines global Shadow Master, partner self-scoped workspace, consumer declarations, event taxonomy, UTM/first-touch and financial truth boundaries. It does not claim the flows are implemented. | Treat as the authoritative architecture contract; implement missing behavior rather than rewriting the document as code. |
| S383 partner continuity / #446 | Merged implementation. Partner referral context survives auth and first-touch acquisition is bound after verified authentication. The real email-confirmation round-trip remained an explicit gate in its PR evidence. | Reuse the existing acquisition path; do not create another acquisition record or change the 90-day rule. Keep email-confirmation operational proof separate. |
| S383 consumer auth continuity / #447 | Merged implementation. Consumer pre-checkout return context and Google auth entry points were added. Google credentials/provider configuration and real provider round-trip remain external configuration/evidence. | Reuse existing auth callback and safe return routing. Do not build a parallel login/return flow. |
| S384 journey instrumentation | Integrated in main. Existing browser-local attempt/return observation and canonical analytics events exist. | Reuse as behavioral observation only. Return remains unverified and is not an order or payment. |
| Existing partner reconciliation | Existing `reconcilePartnerSaleAdmin` is Owner-gated and calls `rubi_reconcile_partner_sale_audited`; the SQL pattern atomically records a confirmed partner sale and admin audit. | Reuse authorization, transaction, duplicate-prevention and audit patterns. Do not call this RPC to mark a generic RUBI order paid; it writes the existing partner-sale/commission source. |
| Existing analytics | `analytics_events` plus `src/lib/rubi-event-taxonomy.ts` already provide the canonical first-party event source and purchase-declaration event name. | Extend the existing taxonomy/source only where a required event is genuinely missing. No second event table. |
| Existing pre-checkout | `rubi-precheckout.functions.ts` revalidates HUB product/supplier availability, positive price, approved HTTPS destination and partner eligibility; it returns readiness/destination. | Keep as the single checkout entry point. Add persistence around this journey only after server-side contract and migration safety are proven. |

## Confirmed gaps and constraints

1. The current main commerce-spine migration defines `rubi_carts`, `rubi_cart_items`, `rubi_orders`, `rubi_order_items` and append-only `rubi_order_events`. It is repository code, not proof of production deployment.
2. `rubi_orders.user_id` is NOT NULL and references `auth.users`; the existing schema is not anonymous/guest-ready.
3. The current order status constraint contains `draft`, `pending_payment`, `redirected`, `cancelled`, `expired`; it does not provide a complete paid/refund/fulfillment lifecycle.
4. The inspected production migration history ended at `20261118001747`; 60 repository migrations were newer at the time of the read-only audit. The commerce spine was absent from the inspected production schema. No selective production migration is permitted.
5. Current pre-checkout records an outbound journey and redirects; it does not persist a canonical provider order or prove payment.
6. Existing `hub_partner_confirmed_sales` is a specialized partner sale/commission source with provider evidence fields and uniqueness protection. It is not a universal consumer order table.
7. The current admin manual reconciliation is specific to partner sales. It must not be overloaded to confirm arbitrary consumer orders.
8. `RUBI_EVENT.PURCHASE_DECLARATION_SUBMITTED` already exists in the event taxonomy, but a taxonomy constant does not prove a secure persisted declaration workflow.
9. The existing feature-flag module has a finite key set and legacy true fallbacks. The new payment-evidence capability must have an explicit fail-closed false default and server-side enforcement; do not inherit a permissive fallback.

## Upgrade sequence

### S382 upgrade — canonical single-product journey foundation

This is not a new generic cart implementation.

- Retain the current one-product pre-checkout and its server-side product/price/HTTPS/partner checks.
- Establish one stable, idempotent server-side journey/order-intent identity for the product and outbound checkout attempt.
- Snapshot only trusted product, price, currency, destination host, referral-link/partner eligibility and first-touch reference data.
- Keep acquisition immutable and optional as an attribution reference; never mutate it during order creation.
- Make consumer declaration persistence require verified authentication unless a separately reviewed secure guest capability is designed. Browsing and pre-checkout remain optional-auth.
- Keep status semantics separate: redirect/return/declaration = pending/unverified, never paid.
- Reconcile the existing migration chain and deployed schema before choosing an additive migration. No duplicate cart/order/declaration table.

### S383 PR A — evidence foundation

- Add only the missing provider-evidence/review capability after the canonical order-intent identity is established.
- Store provider transaction identity, amount in minor units, currency, original provider status/time, provenance, payload hash, import batch reference and review state.
- Deduplicate on provider + provider transaction identity.
- Keep evidence immutable; decisions/review events are audited and append-only.
- Only the single Shadow Master can approve/reject/flag.
- Payment confirmation must atomically require approved evidence, exact order link, exact total and currency. Any mismatch is flagged and cannot transition to paid.
- Refund/reversal must reference original evidence and preserve history; it cannot claim that RUBI issued a provider refund.
- No route, return marker, UTM, user declaration or synthetic fixture can confirm payment.
- New capability flag defaults false and is checked on the server.

### S383 PR B — provider import

Blocked until the Owner supplies an anonymized real export, official documentation and confirms the actual provider name and that report reconciliation is accepted evidence.

- No guessed CSV/XLSX parser, columns, statuses, API, webhook, delivery mechanism or provider transaction key.
- Before those materials arrive, only a provider-neutral adapter contract may be written if it makes no assumptions about provider fields.
- Preview must not persist rows. Approval is Owner-only and audited. Reimports are idempotent. Ambiguous/unmatched rows remain unlinked.

### S383 PR C — review and consumer experience

- Add Owner evidence review only if no existing admin surface already supports the required queue.
- Add consumer declaration / Meus pedidos only against a verified persistence and ownership contract.
- Consumer labels must distinguish declared-awaiting-reconciliation, provider match, paid-confirmed, cancelled and refunded.
- Partner view remains self-scoped and uses existing partner confirmed-sale/commission sources only.
- No customer PII or cross-partner evidence leakage.

## Gates and evidence

All code gates must run on the same final HEAD: TypeScript, lint, build, tests, Hub V1 Integration QA, Sprint 33 QA, four-profile E2E, disposable PostgreSQL contract tests, RLS/grants/IDOR tests, concurrency/idempotency and ledger freshness.

Synthetic fixtures must be clearly labelled SYNTHETIC and are test-only. They do not count as operational payment evidence.

Score remains 39/48 until an actual order is paid using real approved evidence. No production migrations/writes are included. The 60-migration production reconciliation remains a deployment prerequisite, not a reason to revive the blocked historical replay workflow or bypass the release process.

## Owner inputs still required

1. Real anonymized provider export and official documentation.
2. Confirmation of provider's correct name.
3. Confirmation that manual report review is accepted as evidence.
4. Separate explicit authorization for any production deployment/migration after the full migration chain is reconciled.

## Audit links

- S382 PR A: https://github.com/Lucaseagles/blank-canvas-project/pull/442
- S382 PR B: https://github.com/Lucaseagles/blank-canvas-project/pull/443
- S383 architecture contract: https://github.com/Lucaseagles/blank-canvas-project/pull/448
- S383 partner attribution continuity: https://github.com/Lucaseagles/blank-canvas-project/pull/446
- S383 consumer auth continuity: https://github.com/Lucaseagles/blank-canvas-project/pull/447


## Owner clarification — implementation boundary (2026-12-15)

The prompts must be treated as requirements only where RUBI has technical control. RUBI controls its product discovery, pre-checkout validation, partner/UTM attribution, journey reference, outbound attempt, and the limited return context it can observe. Once the consumer enters the external Kairos/Kaiross checkout, RUBI does not control the checkout, gateway, payment method, authorization, capture, settlement, currency charged, fees, split, or provider refund. A return to RUBI is only a return observation.

| Prompt capability | Decision | What RUBI should do |
|---|---|---|
| Single-product pre-checkout and safe outbound redirect | **Implement / reuse now** | Keep the existing HUB product validation, partner eligibility and approved HTTPS destination. |
| Stable journey/attempt identity | **Upgrade now** | Persist/reuse an idempotent RUBI journey reference before redirect. It is not the provider order/transaction ID. |
| Partner attribution, UTM, first-touch and return recognition | **Reuse / complete only proven gaps** | Preserve existing S383/S384 work and existing event source. Return/UTM never prove sale or payment. |
| Consumer purchase declaration | **Implement as declaration only** | Record a clearly unverified consumer statement, with ownership/privacy controls. It must not update paid status. |
| Provider transaction/evidence import | **Blocked on real provider material** | Wait for anonymized real export and official documentation; do not invent format, fields, currency precision, IDs or status meanings. |
| Currency, amount, fees, FX, split and settlement | **External facts only** | Store/report only what a real provider source explicitly supplies and documents. No conversion, fee inference, split or settlement calculation. |
| Owner review and matching | **Conditional/manual** | Review actual supplied report rows; preserve provenance; unmatched/ambiguous rows remain unresolved. Manual typing or approving a declaration is not provider evidence. |
| Payment-confirmed consumer state | **Blocked until verified external evidence** | Only an audited server-side match to real, documented and approved evidence may update this state. |
| Checkout/gateway/webhook/API/refund execution | **Out of scope** | Do not build or simulate provider-owned functionality. |
| Generic multi-item cart or duplicate ledgers | **Do not build** | Preserve the approved one-HUB-product journey and reuse existing data/event sources. |

### Practical sequencing

1. S382 upgrade: finish only the RUBI-controlled journey/attempt identity and any missing safe persistence around the existing pre-checkout. Do not turn it into a provider order or a generic cart. Reconcile the existing migration chain before any schema choice; no production migration/write.
2. S383 PR A: build only the provider-neutral evidence envelope and audited review foundation if fields can remain faithful to source values without guessed currency/amount semantics. Otherwise defer those field-specific constraints until provider documentation arrives. No paid transition from declarations or return events.
3. S383 PR B: remain blocked until an anonymized real export, official docs, provider identity and Owner confirmation of accepted reconciliation evidence are available.
4. S383 PR C: implement the honest journey/declaration/review states that can be supported now. Keep “awaiting external reconciliation” distinct from “payment confirmed”.
5. Do not change the 39/48 score based on instrumentation, declarations, synthetic fixtures or test-only evidence. No production deployment authorization is implied.

The deliverable is a reliable journey and attribution layer plus a controlled process for reconciling external evidence when it becomes available—not a RUBI-owned payment system.
