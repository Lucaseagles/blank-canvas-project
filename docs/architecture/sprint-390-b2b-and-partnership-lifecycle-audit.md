# Sprint 390 — B2B and partner lifecycle connection audit

Date: 2026-12-16  
Base: `main` at `039ec0c7832ed59e677835fd94c388764d084dd3`  
Scope: read-only code and test audit. No production writes, migrations or external integrations.

## 1. Merchant / wholesale journey

### Verified existing code
- `/wholesale` loads the approved merchant HUB catalog through `getMerchantHubCatalog`.
- It filters by category/search, calculates unit prices from configured B2B tiers, enforces minimum quantities in the client quote simulation and computes a preview total.
- It includes `RubiBusinessQuotePanel` and a repeat-quote interaction.
- The UI explicitly says the preview does not create an order, reserve stock, fix prices or send data to a supplier.
- The flagship storefront tests check the B2B quote funnel and Owner-only funnel reporting.

### What this does not prove
- A quote simulation is not a persisted supplier quote request.
- A repeated quote preview is not a confirmed B2B order.
- The route alone does not prove supplier response, negotiation, acceptance, stock reservation, fulfillment or payment.
- Do not call estimated quote totals revenue or order value.

### Required lifecycle to complete
1. Merchant application, identity/business verification and Owner approval.
2. Merchant-specific catalog eligibility and current price/availability snapshot.
3. Quote request persisted with merchant, lines, quantities, terms, destination and versioned product/price snapshots.
4. Supplier response/alternative, validity window, freight, tax and lead time.
5. Merchant accepts or declines a specific supplier quote revision.
6. Accepted quote creates one B2B order with immutable line/price/terms snapshot and idempotency key.
7. Stock reservation and release/expiry rules.
8. Payment evidence and reconciliation appropriate to the actual provider; do not reuse consumer external checkout assumptions without validating the B2B provider.
9. Picking, dispatch, tracking, delivery and partial fulfillment.
10. Cancellation, returns, disputes, invoice/tax documents and supplier settlement.
11. Merchant/supplier dashboards with status history and audit.

### Architecture boundaries
- Reuse the existing HUB catalog and wholesale quote structures where suitable; inspect actual schema before adding any table.
- Keep B2B order state distinct from consumer journey declarations and partner commissions.
- Keep `hub_products ≠ products`.
- Do not reserve stock or claim an order from client-side quote simulation.
- Price/stock/terms must be revalidated server-side at acceptance.
- Every state transition needs authorization, audit, idempotency and concurrency protection.

## 2. Partner recruitment and team journey

### Verified existing code
- `/creators` is a public creator discovery/recruitment page.
- It explains partner types and sends applicants to partner onboarding.
- Onboarding captures partner type, niche and audience range and presents the application as subject to review.
- Partner portal displays a creator-team section but explicitly says team formation/management is Shadow Master controlled at this stage.
- Admin has `RubiCreatorTeamsAdmin` and `rubi_creator_prospects`; its tests state no payment, grant or link is created there.
- Campaign opportunities component shows only currently assigned, approved and licensed materials. It revalidates permission before copying and never publishes automatically.
- Partner referral links currently serve product/customer acquisition; they must not be repurposed as partner-recruitment attribution.

### Gaps
- A prospect CRM record is not a partner-to-partner invitation, attributed application or approved team membership.
- A public creator directory is not a recruiting/referral program.
- No evidence yet of a partner-controlled invite link with immutable source, applicant consent, expiry, attribution, anti-self-referral and recruitment conversion reporting.
- Team membership, mentor hierarchy, team lead permissions, campaign assignment and any override/bonus policy require explicit approval and legal/commercial rules.
- Campaign materials can be copied; this does not mean they are automatically published to social networks or that external reach/sales are synchronized.

### Required lifecycle to complete
1. Owner defines approved team structure, roles, niche taxonomy, limits and eligibility.
2. Partner may invite a prospective creator only if the program is enabled for that partner.
3. Invitation creates a recruitment-source claim separate from customer referral and partner product link.
4. Applicant sees clear consent and applies through the existing onboarding.
5. Source is preserved through password, Google OAuth and email-confirmation callbacks.
6. Shadow Master reviews identity, niche, audience fit, conflicts and compliance.
7. Approval creates partner profile/grants only through the existing controlled approval flow.
8. Team membership and mentor relation are recorded only after approval and acceptance.
9. Partner can see only permitted team aggregate metrics; no access to private invitee/customer data.
10. Campaign assignments and creative licenses are explicit and revocable.
11. Any reward/bonus requires a separate versioned agreement, margin approval, confirmed eligible sales and reversals policy.
12. Recruitment, activation, customer acquisition, sale, commission and payout remain distinct metrics.

## 3. Campaign and creative distribution

### Existing
- Master campaign planning, creator team assignments, product and movement/variant creative, approvals and licensed partner materials exist.
- Partner opportunity endpoint rechecks team, product, audience, approval status and license validity.
- Partner receives copy-ready content with advertising disclosure and must use their individual product link.
- Campaign planning and creative copying do not publish to external platforms.

### Missing/needs proof
- Complete campaign lifecycle from brief → budget/margin approval → target audience → product/grant eligibility → creative/rights approval → partner assignment → partner acceptance → channel publication evidence → reporting → expiry/revocation.
- Official platform integrations, provider publication receipts, reach metrics, API permissions and sales sync are not proven.
- A planned distribution, copied creative or click is not a sale.
- Preserve immutable campaign and creative versions for historical audit.

## 4. Premium 1 transversal UX

- Keep merchant and partner surfaces as light as consumer profile: concise hierarchy, compact controls, content-first, restrained badges and no heavy decorative gradients.
- Keep quote status and campaign authorization visually clear without creating false success or urgency.
- Distinguish draft, submitted, approved, accepted, expired, fulfilled and paid states.
- Maintain keyboard, mobile, accessibility and loading/error/empty states.
- Preserve existing capabilities; do not remove controls to simplify the screen.

## 5. Ordered implementation plan

1. Inspect existing quote tables, functions, RLS and migrations; map quote panel to persisted quote APIs.
2. Implement a true supplier quote request only if no equivalent exists; otherwise connect current entities.
3. Define quote revision/expiry and server-side acceptance; add B2B order snapshot only after schema audit.
4. Add supplier response and merchant acceptance with idempotency and audit.
5. Connect stock, freight, delivery and return lifecycle through real source-backed services.
6. Define Owner-governed partner recruitment policy and separate recruitment attribution entity only if no existing compatible entity exists.
7. Preserve recruitment source through all auth callback types.
8. Add accepted team membership and least-privilege team views.
9. Complete campaign lifecycle and partner acceptance, rights and external publication receipts.
10. Premium 1 visual pass across merchant and partner portal.
11. Run same-HEAD automated gates; real supplier/merchant/platform homologation remains final.

## 6. Acceptance and safety

- [ ] No client-only quote preview is reported as a persisted quote or order.
- [ ] Supplier quote revisions and price snapshots are immutable and auditable.
- [ ] B2B order acceptance is server-side, authorized and idempotent.
- [ ] Stock reservation/fulfillment states are explicit and reversible.
- [ ] Recruitment attribution is separate from consumer referral and partner-to-customer acquisition.
- [ ] Team membership requires Owner approval and participant acceptance.
- [ ] No automatic partner grant, commission, bonus or payout from recruitment.
- [ ] Campaign materials are only exposed under current product/team/license approval.
- [ ] No external platform publication or sales sync is claimed without official integration evidence.
- [ ] No production migration or write is performed as part of this audit.

## Out of scope
No production migration, data mutation, supplier/marketplace API, payment integration, stock reservation, commission or payout.
