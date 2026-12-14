# RUBI — Product-level partner checkout automation (Sprint 382 follow-up)

Status: architecture decision / implementation contract. This document does not enable checkout, run a production migration, or confirm a payment-provider capability.

## Product rule

A RUBI-owned commercial product is created once by the Owner in the HUB catalog. The product record is never duplicated per partner. The Owner configures its official checkout and the partner modalities accepted by that product. The system then evaluates partner eligibility and exposes the product in the eligible partner's storefront.

Each eligible partner + product + modality has a stable, individual referral identity. The public storefront and checkout link are generated from that identity; browser input must never supply an arbitrary destination URL or partner identity.

## Catalog boundary

- `hub_products` is the RUBI-owned commercial catalog for this flow.
- `products` remains a separate marketplace/discovery catalog. Do not silently reinterpret an external affiliate URL as an Owner-controlled RUBI checkout.
- `Achadinhos` remains discovery/content/traffic only: no partner checkout, no commission attribution, no order creation.
- The commercial `Loja RUBI` flow uses an individually verified product checkout. A marketplace product may enter this flow only after an explicit, separately reviewed provider/ownership contract exists.

## Reuse before adding

The production catalog already contains:
- `commercial_profiles` with `partner_type` and approval status;
- `hub_partner_agreements` for the existing commercial agreement;
- `hub_partner_product_grants` for product authorization;
- `hub_partner_referral_links` for partner/product referral identity;
- `hub_partner_referral_visits` for visit evidence;
- `hub_partner_confirmed_sales` for confirmed sale evidence and existing commission snapshots.

Reuse these structures and their audited server-side workflows. Do not create another partner table, product table, commission ledger, payout ledger, or sale ledger.

The current grant/link model is HUB-product-specific and does not itself encode a product's allowed modalities. Add only the smallest additive relation/configuration needed to express:
1. product accepts one or more defined partner modes;
2. partner profile's approved mode is eligible for that product;
3. an approval/grant and active agreement are still required.

Do not overload `partner_type` or trust a browser-supplied mode. If the same partner can hold multiple distinct modes, model the approved mode on the partner-product authorization explicitly rather than cloning the product.

## Automated lifecycle

1. Owner saves and activates one HUB product with an official HTTPS checkout that passes the existing supplier-host verification.
2. Owner selects allowed partner modes and default/explicit commercial terms using the existing audited agreement rules.
3. A server-side eligibility process finds approved partner profiles whose mode is accepted and whose agreement is active. It may prepare product-grant/link candidates, but it must not silently approve a partner or invent commission terms.
4. Existing Owner approval/grant RPC remains authoritative. Once granted, a server-side idempotent ensure-link operation creates or reuses exactly one active referral link for that partner/product/mode. Revocation disables access and link use; it does not delete historical evidence.
5. The partner storefront is populated from active grants + active verified links + current product eligibility. No manual product duplication or arbitrary checkout URL.
6. Every visit, pre-checkout view, authenticated signup/acquisition, order redirect, and provider-confirmed sale remains a distinct event/evidence class.

## Customer acquisition and repeat purchases

- On a partner checkout/storefront entry, capture the referral code server-side and preserve it through login/signup (Google/email only where already configured and supported).
- After authentication, bind first-touch acquisition through the existing `rubi_bind_partner_customer_acquisition` workflow. Acquisition is not an order or sale.
- Keep the existing immutable first-touch policy and 90-day window. Do not overwrite an existing acquisition because a customer later clicks another partner link.
- On later purchases through the RUBI commercial store, resolve the customer's still-valid first-touch partner and the active referral link for the specific product. A product is eligible only if that partner is still approved, has an active agreement, an active grant, and an active link for that product/mode.
- Snapshot the resolved `referral_link_id` and partner/product/mode attribution on a single-product checkout-intent record before external redirect. Do not rely on the browser to resubmit attribution after login.
- If the original partner is no longer eligible or the first-touch window expired, do not attribute the purchase to that partner. Do not silently transfer it to another partner.
- Customer acquisition remains distinct from purchase. A signup never creates a commission.

## Checkout and payment truth

- One external provider checkout per product/pre-checkout journey in this initial flow. Do not create a multi-product payment cart or multi-supplier mixed order.
- RUBI validates the current product, official checkout host, partner eligibility and referral identity immediately before redirect.
- Redirect/open/return URL is not payment confirmation.
- Use provider identifiers, webhooks, UTM parameters or partner reference parameters only after their behavior is documented and tested against official provider capabilities. No assumed Kairos API, webhook, split-payment, or attribution feature.
- Only independently verified provider evidence or the existing Owner documentary reconciliation path may create a confirmed sale. Reuse `hub_partner_confirmed_sales`; do not add a second commission ledger.
- Commission is derived from the applicable registered agreement and confirmed-sale process, not from a frontend percentage.

## Pre-checkout model — replaces the traditional cart

The RUBI does not operate a payment gateway and Kairos remains the external financial checkout. Therefore the first release must NOT expose a traditional multi-product cart or imply that several products can be paid in one transaction.

- The commercial purchase unit is one product and one external checkout journey.
- Replace the cart concept with a single-product pre-checkout / checkout-intent flow: product offer page, verified price/availability snapshot, partner and campaign attribution, optional authenticated customer context, approved marketing components, and one outbound provider redirect.
- Persist a lightweight, idempotent checkout-intent/event record only if required for attribution and audit. It is not a payment, order paid state, receivable, commission or financial ledger.
- If the existing `rubi_carts` / `rubi_cart_items` / cart-based order implementation has not shipped, do not build UI around it; supersede or remove it from the release path through a reviewed forward-only change. Do not apply destructive production migrations.
- If those structures already exist in a deployed environment, leave historical data intact and disable the cart feature via its flag; use a forward migration only if a verified schema adjustment is required.
- A wishlist/saved-products list may let customers bookmark several products, but it must be clearly separate from a cart and must not imply a combined purchase.
- Cross-sell/order-bump suggestions may be shown as a separate offer, but each item requires its own external checkout unless Kairos officially documents a supported bundled checkout and we test it end-to-end.
- Pre-checkout persuasion may include product benefits, transparent pricing, real testimonials/social proof, applicable guarantee/returns terms, FAQs, urgency only when factually supported, and a clear provider handoff. Never fabricate scarcity, testimonials, countdowns or guarantees.
- The provider receives the customer for payment. RUBI records redirect intent and attribution, not payment completion. Provider-confirmed sales require an official verified event/API/report or the existing audited documentary reconciliation process.

## Security and operational requirements

- All eligibility resolution, link creation, acquisition binding, order attribution and state changes run server-side.
- Validate Supabase Auth identity from the trusted session; never trust a user ID, partner ID, referral link ID, mode, amount, or checkout URL supplied by the browser.
- RLS and existing service-role-only boundaries remain intact. Owner/Shadow Master can inspect; only Owner-authorized audited operations mutate commercial configuration.
- Preserve `hub_products != products`, acquisition != sale, and first-touch attribution.
- Feature flags remain disabled by default. No production writes or migration execution as part of this ADR.
- Any schema addition must be additive, tested on disposable PostgreSQL 17.6, and verified against the actual production catalog snapshot before merge.

## Acceptance tests

1. One HUB product appears once in the catalog, but in multiple eligible partner storefronts without product duplication.
2. One pre-checkout intent represents exactly one product and one external checkout redirect; no multi-product cart can be submitted as one purchase.
2. A product that does not accept a partner mode is not shown to that mode.
3. Pending/rejected partners, inactive agreements, revoked grants, inactive products, or unverified checkouts cannot generate/execute a link.
4. Repeated eligibility/link-generation calls are idempotent.
5. Partner A's customer signs up through A's link; attribution survives OAuth/email return and remains first-touch.
6. The customer later visits the general RUBI store and buys a different product: only A's still-valid, active product-specific link can be snapshotted for that order.
7. A later click by partner B does not overwrite A's first-touch acquisition.
8. A signup, visit, checkout redirect, or provider return without verified payment creates no confirmed sale or commission.
9. Confirmed sale uses the correct product-specific referral link and existing agreement calculation path.
10. Achadinhos creates no partner attribution or commercial order.
11. Consumer, partner, merchant/logistics and Shadow Master E2E checks preserve their permissions.
12. All relevant gates pass on the same final HEAD; production remains untouched.

## Known gaps before implementation can be called complete

- Production catalog currently shows the HUB partner grants, referral links, visits, agreements and confirmed sales tables. The first-touch acquisition table/function exists in repository migrations/code but was not present in the latest production catalog query; reconcile this discrepancy before depending on it in production.
- Current commerce PR B supports a single `hub_products` item and explicitly blocks partner checkout. Its disposable PostgreSQL job passed, but that does not validate the end-to-end partner lifecycle.
- Existing `hub_partner_product_grants` and `hub_partner_referral_links` do not include a product-level allowed-mode configuration. Implement that additive contract only after checking existing enum/type conventions and the full schema.
- Current provider integration has no verified Kairos webhook/API/split-payment capability in evidence. Keep provider confirmation blocked until documented and tested.
