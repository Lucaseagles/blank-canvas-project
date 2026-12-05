# Sprint 381 — Partner attribution and financial evidence gap audit

**Classification:** audit / upgrade-only. No V1 coverage point claimed.
**Scope:** repository implementation review. No production database access or migration was performed in this audit.
**Baseline:** reviewed source and migration files on the repository default branch on 2026-12-03. Recheck branch/production drift before any release decision.

## Executive result

RUBI already has substantial partner infrastructure: referral links and visits, partner/product grants, commercial agreements, immutable first-touch customer acquisition, manually audited sale reconciliation, partner statements, payout allocation code, and a separate canonical finance-domain migration set.

The principal gap is not absence of a partner module. It is the missing verified bridge between a customer's acquisition record and a later product/order/payment event. The current acquisition record is explicitly not a sale or commission. The manual sale path records a sale against a selected referral link; the inspected implementation does not resolve the customer acquisition record against the purchased product or canonical order.

## Evidence-backed current state

| Capability | Evidence inspected | Assessment |
|---|---|---|
| First-touch customer acquisition | `supabase/migrations/20261126140000_rubi_partner_customer_acquisition.sql`, `src/lib/rubi-partner-customer-acquisition.functions.ts` | Implemented. One immutable record per customer, 90-day window, partner/link/product references, server-side authenticated binding and privacy-safe aggregate stats. |
| Acquisition-to-future-purchase attribution | `docs/commerce/sprint-322-partner-customer-acquisition.md` | Explicitly future work. The document says a future first-party checkout must resolve the active acquisition against the purchased SKU and require current grant/agreement. External checkout without trusted attribution metadata is not automatically credited. |
| Manual sale confirmation | `supabase/migrations/20261115010000_rubi_partner_sale_reconciliation_atomic.sql`, `src/lib/partner-sales-reconciliation-admin.functions.ts`, `src/routes/admin/partner-sales.tsx` | Implemented as Owner-audited manual documentary reconciliation. The RPC validates active link, approved partner, active product grant and agreement; inserts sale and audit event atomically. |
| Automatic provider confirmation | Same manual reconciliation migration and commerce observability contract | Not demonstrated. The manual RPC explicitly states it does not verify provider payment by itself. |
| Duplicate external sale protection | Existing ledger constraint referenced by reconciliation migration | A unique source + external order ID constraint is relied on. Validate provider/source normalization and cross-source duplicate matching before claiming global deduplication. |
| Partner statements | `src/lib/partner-statement.functions.ts` | Implemented for sales associated with the partner's referral links; payout allocations are projected into paid/partial/pending status. |
| Partner payouts | `src/lib/partner-payout-settlement-admin.functions.ts`, `supabase/migrations/20261118040000_rubi_partner_partial_payouts.sql` | Application and migration code support partial allocations, but production readiness is blocked by historical schema drift evidence. |
| Financial reversals | `supabase/migrations/20261118050000_rubi_financial_domain_core_sprint252.sql`, `20261118060000_rubi_finance_atomic_operations_sprint253.sql` | Canonical ledger design supports compensating reversals. A ledger reversal is not an external gateway refund and does not itself reverse a legacy partner sale or payout. |
| Provider integrations | `docs/finance/sprint-260-finance-migration-preflight.md`, `docs/commerce/rubi-commerce-journey-observability.md` | No Kairos or marketplace API is assumed. Manual review and report-import are valid observation modes; redirect-only is not proof of payment. |

## Critical gaps to close

### G1 — Acquisition-to-order bridge (highest priority)

The acquisition table stores `customer_user_id`, `commercial_profile_id`, `referral_link_id`, `acquired_product_id`, and a 90-day expiry. The current sale reconciliation path accepts a referral-link ID and external order evidence. The inspected code does not join these records through a verified customer/order/product reference.

Required future behavior:
- Resolve the authenticated customer acquisition server-side at order creation or trusted provider-report import.
- Match the purchased catalog identity using both catalog type and product ID; do not compare bare UUIDs across `hub_products` and `products`.
- Require the acquisition to be within its valid window and revalidate partner approval, agreement, and product grant at the commercial decision point.
- Preserve first-touch acquisition separately from last eligible touch and any explicit product-level override.
- Store the attribution rule and agreement revision snapshot with the resulting sale/order.
- Never credit an unrelated product merely because the customer was once acquired by a partner.

### G2 — Attribution precedence and conflicts

The current acquisition model enforces one first successful partner binding per customer. It does not, by itself, define how later partner participation, a different partner's product storefront, coupon codes, marketplace attribution, or multi-level referrals interact.

Before implementation, Shadow Master rules must define:
- first-touch vs last eligible touch precedence;
- product-level eligibility and override behavior;
- conflict resolution for multiple partners and multi-level trees;
- expiry, renewal, revocation and customer account deletion behavior;
- whether any assisted-sale share exists, and how commission is split without duplication.

### G3 — Provider evidence and sale lifecycle

The manual RPC is correctly described as documentary Owner review, not a provider webhook. A checkbox and evidence reference are operator attestations, not independent automated verification.

Required future behavior:
- explicit source observation modes: redirect-only, customer-return, manual-review, report-import, official integration;
- idempotent import keyed by normalized provider + external order reference, with cross-source matching controls;
- pending, verified, rejected, cancelled, refunded and disputed states;
- immutable evidence provenance and append-only correction/reversal events;
- separate gross order value, provider commission, seller settlement, RUBI cash receipt and partner commission.

### G4 — Payout deployment drift

The repository's `partner-payout-settlement-admin.functions.ts` calls the JSONB allocation signature for `hub_settle_partner_commissions`. The finance preflight and release-manifest documents report that production still exposes the legacy UUID-array signature and a unique `sale_id` payout-item constraint, which prevents installments.

This is a previously recorded production observation, not a fresh production check in this audit. Before enabling payout actions:
1. Re-read production migration history, function signatures, constraints, grants and policies.
2. Reconcile migrations by SQL content/checksum and actual catalog objects, not filename alone.
3. Run the exact dependency-ordered migrations on a disposable database.
4. Run negative authorization, partial allocation, over-allocation, concurrency and audit-atomicity tests.
5. Obtain explicit deployment authorization before production changes.

### G5 — Refund and reversal semantics

The canonical finance ledger contains compensating-entry reversal logic. This is not evidence that the partner sales sub-ledger has a complete refund/chargeback lifecycle. Add an explicit mapping from external refund/dispute evidence to the original sale, commission obligation, payout state and compensating entries. Never delete or overwrite the original sale or payment evidence. Never claim that a ledger reversal issued a provider refund.

### G6 — Partner growth experience

The portal already includes partner storefront, acquisition card, licensed creatives, campaign opportunities, growth academy, creator studio, and finance dashboard components. The reviewed portal contains some differentiated affiliate milestone UI and team messaging, but this audit does not establish full end-to-end differentiation for nano/micro creators, influencers, experts and configurable partner types.

Audit each category's onboarding, permissions, goals, missions, learning content, rewards, storefront capabilities and financial terms. Keep the common financial ledger and Master governance shared; do not fork duplicate partner modules.

## Recommended delivery sequence

1. Build a read-only integration map and tests for the current acquisition -> referral link -> confirmed sale -> payout path.
2. Define the attribution decision table and add database constraints/RPC tests before implementing new checkout behavior.
3. Implement the trusted acquisition-to-order resolver for first-party checkout; keep external providers in manual/report-import mode until verified signals exist.
4. Add explicit refund/dispute lifecycle mapping to the existing sale and finance ledgers.
5. Reconcile payout migration drift in a disposable database and prepare a separate, explicitly authorized deployment plan.
6. Complete category-specific partner journey audit and close only the genuinely missing experiences.

## Acceptance evidence required before any coverage claim

- Authenticated customer acquires Partner A through a valid product link; acquisition is recorded once.
- Within the valid window, the customer purchases the acquired product through a trusted first-party order; the correct partner is attributed once.
- Customer purchases an unrelated product; no unsupported commission is created.
- Partner B later participates; precedence is deterministic and audited.
- Partner approval, grant or agreement is revoked before purchase; attribution is rejected or held according to the approved rule.
- Duplicate provider report rows and repeated webhook/import attempts do not duplicate a sale or commission.
- Refund, partial refund and chargeback create correct compensating entries and do not erase original evidence.
- Payout installments cannot exceed the eligible commission and are visible consistently in partner and Master statements.
- RLS/authorization isolation is tested for consumer, partner, merchant and Shadow Master.
- All required gates pass on the same final HEAD.

## Score treatment

This audit is **upgrade-only / evidence-gap discovery**. It does not close a V1 criterion and does not change the official 39/48 (81.3%) score. A future point can be considered only when the applicable matrix criterion's full acceptance evidence is demonstrated and accepted.
