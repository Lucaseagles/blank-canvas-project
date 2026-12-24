# Sprint 396 — Multi-origin commercial offer architecture

Date: 2026-12-17  
Base intent: current `main` after the consumer referral callback fix (#469).  
Scope: architecture contract and dependency plan based on current repository audits and the Owner's clarified commercial strategy. This document does not claim new runtime capability.

## 1. Objective

Prepare RUBI Eagles to distribute products from multiple commercial origins through one consumer experience and eligible partner vitrines, while preserving source identity, contractual commission rules, supplier economics, and accurate order/payment evidence.

The target is not a collection of independent partner stores. The consumer-facing destination remains the single official RUBI Eagles Store, alongside marketplace discovery/affiliate destinations where the purchase occurs externally.

## 2. Commercial origins must remain distinct

### A. Marketplace affiliate offers

Examples include Mercado Livre, Shopee, Amazon and other supported affiliate programs.

- RUBI may import or register eligible marketplace products in the existing marketplace catalog (`products`) when the current ingestion and licensing rules permit it.
- A partner may distribute an approved tracked affiliate destination only when the relevant marketplace program supports that attribution.
- Partner earnings are limited by the actual approved external commission terms and evidence reported by that marketplace.
- RUBI cannot arbitrarily set a 20% partner commission on an external marketplace sale if the external program does not provide that amount or an authorized separate funding agreement.
- Marketplace product discovery and outbound purchase remain distinct from a RUBI Store order.

### B. Direct supplier / warehouse offers

- Supplier-origin products belong to the HUB / supplier commercial domain (`hub_products` and existing supplier structures).
- RUBI may negotiate acquisition cost, wholesale tiers, fulfillment, shipping, return terms and service levels.
- RUBI may set its own official Store price and campaign economics only within supplier agreement, applicable law and actual operating costs.
- Partner remuneration may be funded from the verified distributable margin, with product-specific and level-specific rules.
- A quote preview is not an accepted quote, reserved stock, order, payment or fulfilled shipment.

### C. RUBI-owned commercial offers

- The only official in-app storefront remains RUBI Eagles Store.
- A supplier-origin item can be sold through the RUBI Store without creating a supplier-owned storefront.
- Product origin (marketplace, supplier, RUBI-owned) and sales channel (RUBI Store or external marketplace) are separate dimensions.
- If RUBI later sells its own inventory through Mercado Livre or Shopee as a seller, that is a separate seller/listing/order/fee/fulfillment contract, not the same as an affiliate link.

## 3. Verified existing boundaries and foundations

- Marketplace discovery/search/detail uses `products`.
- RUBI Store and partner HUB grants use `hub_products`.
- `hub_partner_product_grants.product_id` references `hub_products(id)`.
- Legacy `video_products.product_id` and `videos.product_id` reference `products(id)`.
- Creator Studio submissions currently do not persist a product identity; Owner review creates a draft without a product association.
- Partner portal already exposes approved HUB product grants and product-specific partner acquisition links.
- The HUB pre-checkout revalidates active product/supplier, price and approved HTTPS destination.
- The consumer purchase declaration remains awaiting external reconciliation; it is not payment evidence.
- Partner/customer acquisition is distinct from sale, order, commission and payout; the existing first-touch acquisition window is 90 days.
- The consumer Achadinhos/video feed integration (#467) preserves original video sources and does not merge catalog tables.
- Partner referral callback handling was corrected in #469; OAuth/email callback behavior still requires real hosted homologation.

These foundations do not yet prove marketplace product grants, multi-origin partner vitrines, a unified offer model, supplier fulfillment, or variable partner commissions.

## 4. Critical modeling decision

Do not merge `products` and `hub_products`, and do not infer identity from UUID, title, SKU, image or price.

Before adding tables or columns, inspect all existing offer, campaign, grant, supplier, price, checkout and commission structures. If no suitable structure exists, propose a typed commercial-offer association that references the original catalog identity rather than copying catalog records.

The eventual contract must distinguish at least:

- `catalog_origin`: marketplace, supplier/HUB, RUBI-owned;
- `sales_channel`: external marketplace affiliate, external RUBI seller listing, official RUBI Store;
- `catalog_type` and source product ID: typed identity, never a bare ambiguous UUID;
- external program / supplier agreement and version;
- destination / checkout owner and validation state;
- current price, reference-price evidence, acquisition cost, shipping, taxes, fees, discounts and currency;
- available stock / quantity source and freshness;
- campaign and coupon eligibility, quantity cap and validity window;
- gross margin, contribution margin and distributable partner pool;
- partner grant / eligibility and versioned remuneration rule;
- evidence state: impression, click, redirect, checkout, reported order, confirmed sale, settlement, refund and payout.

Do not create a generic ledger that duplicates existing finance or analytics records. The canonical offer contract must point to the correct existing financial evidence and attribution mechanisms.

## 5. Partner remuneration principles

1. Marketplace affiliate remuneration is bounded by the actual marketplace program terms or a separately authorized funding agreement.
2. Direct supplier / RUBI Store remuneration can be designed from verified distributable contribution margin after acquisition cost, platform/payment fees, shipping subsidy, taxes, discounts, expected returns and operational costs.
3. A 20% illustration is a target scenario, not a default commission or a promise. It is allowed only where the agreement and real margin support it.
4. Partner level may change the eligible share under a versioned agreement, but cannot create money beyond the funded distributable pool.
5. A partner's consumer acquisition and LTV may contribute to qualification/level progression only using valid, privacy-governed, deduplicated customer activity and verified paid/retained outcomes.
6. A partner may earn on other eligible products in their approved showcase only when the product's attribution and remuneration rules explicitly allow it.
7. Customer acquisition, partner recruitment, product click, consumer declaration, reported order, confirmed sale, commission eligibility, settlement and payout remain separate states.
8. Refunds, cancellations, chargebacks, fraud and attribution conflicts must reverse or hold remuneration according to the versioned agreement.

## 6. Pricing, comparison and promotion safeguards

- Market comparisons must use genuinely equivalent products/specifications and record source, timestamp, condition, shipping, taxes and seller/availability context.
- Do not compare unlike SKUs or omit shipping/fees to claim a lower price.
- Reference prices and percentage savings must be evidence-backed and comply with applicable consumer rules.
- Limited-quantity coupons require real stock/budget controls, exact eligibility, expiry and atomic redemption limits.
- Never invent scarcity, competitor prices, savings, stock, reviews or urgency.
- Paid distribution must be identified as advertising/sponsored placement and budgeted separately from organic ranking.
- Ranking must balance consumer relevance, verified savings, supplier quality, availability, delivery, return terms, contribution margin and user-approved preferences—not commission alone.

## 7. Required implementation order

### Gate 1 — Complete existing architecture audits

- Reconcile the pending video catalog boundary audit (#455) with the latest main.
- Reconcile the partner referral-network audit (#456); keep partner recruitment separate from customer acquisition.
- Mark the callback issue in #457 as addressed by merged #469, while retaining unresolved database/migration and hosted-auth verification items.
- Reconcile B2B lifecycle audit (#460), privacy/personalization audit (#461), consumer discovery-to-purchase audit (#462), and campaign distribution audit (#468).
- Update the ecosystem inventory (#458) against the current main rather than merging its older snapshot as current truth.

### Gate 2 — Typed catalog association for content and grants

- Decide and test a reversible typed association for videos and partner product grants.
- Preserve all existing marketplace associations.
- Add HUB associations only through authorized active grants.
- Update Creator Studio, Owner review, consumer video feed, product detail and admin surfaces together.
- Reconcile migration history and intended production schema before any migration deployment.

### Gate 3 — Commercial offer and partner showcase

- Audit whether existing offer/campaign/grant structures can represent multiple origins.
- Extend existing structures where safe; create a new typed association only if a proven gap remains.
- Add marketplace affiliate products only through supported program feeds/links and permitted terms.
- Add supplier-origin products using verified supplier costs, stock, shipping and agreement terms.
- Build partner showcase from eligible offers with source-specific destination and remuneration disclosures.

### Gate 4 — Supplier B2B lifecycle

- Persist supplier quote request and immutable revisions if no equivalent exists.
- Supplier responds with validity, price, stock, freight, taxes and lead time.
- Merchant/RUBI accepts a specific revision server-side and idempotently.
- Only then create a B2B order snapshot, reserve stock, record payment evidence, fulfill and handle returns.
- Keep B2B order lifecycle separate from consumer declarations and partner commissions.

### Gate 5 — Margin-funded remuneration and LTV levels

- Define versioned product/source agreements and the distributable margin calculation.
- Model partner-level shares only within that pool.
- Define eligible LTV window, cohort, exclusions, privacy purpose, returns and anti-fraud.
- Expose predicted vs confirmed vs settled commission distinctly.
- Do not issue commission or payout from a click, signup, acquisition, estimated quote or self-declaration.

### Gate 6 — Campaign distribution and intelligence

- Connect approved content, partner grants, licensed creative, source-specific links and campaign versions.
- Distinguish planned/manual publication from provider-confirmed publication.
- Add official social or marketplace integrations only after API scope, account authorization, platform review and evidence contracts are verified.
- Implement recommendation changes only after Sprint 391 consent-purpose governance and server enforcement are resolved.

### Gate 7 — Final homologation

- Use real approved marketplace accounts/products, supplier contracts, stock, checkout and provider reports.
- Verify order, payment, settlement, refund and commission reconciliation.
- Verify partner, merchant, supplier and logistics role boundaries.
- Keep unavailable external integrations explicitly blocked rather than simulating success.

## 8. Current blockers and evidence limits

- No verified universal marketplace API or unified marketplace commission contract is assumed.
- No Kairos/Kaiross sales webhook or API is assumed.
- Current B2B quote preview is not a persisted supplier order.
- Partner HUB grants do not yet prove marketplace product authorization.
- Legacy video associations are marketplace-only.
- Behavioral event writes and personalization updates need the complete privacy-purpose audit before behavioral ranking expands.
- No current evidence in these audits proves real supplier fulfillment, inventory reservation, marketplace conversion import, settlement or payout.

## 9. Acceptance criteria for future code PRs

- [ ] Existing catalog identities and legacy marketplace video associations remain valid.
- [ ] No product identity is inferred by matching text, UUID, SKU, image or price.
- [ ] Partner sees only currently authorized products/offers for each source.
- [ ] Each offer routes to its correct checkout owner and destination.
- [ ] Commission rule is source-specific, versioned, funded and auditable.
- [ ] LTV progression uses approved, privacy-governed and verified outcomes.
- [ ] Price comparison and coupons are evidence-backed and quantity/expiry controlled.
- [ ] Consumer, partner, merchant, supplier and logistics permissions are least-privilege.
- [ ] No duplicate catalog, attribution ledger, order ledger, commission ledger or analytics ledger is introduced.
- [ ] Build, TypeScript, ESLint, Hub V1 QA, Sprint 33 QA and authenticated four-profile E2E pass on the same HEAD for runtime changes.
- [ ] Production migrations, real provider connections, external publication, payment, supplier fulfillment and payout remain separately authorized and evidenced.

## 10. Out of scope for this architecture document

No schema migration, production write, marketplace API, supplier API, payment integration, stock reservation, external publication, commission issuance or payout.
