# RUBI Eagles — Cross-login Commerce Connection Contract

**Status:** architecture contract / implementation planning. This document does not claim that the flows below are fully implemented, does not change production data, and does not authorize a production migration.

## 1. Product principle

The consumer-final experience is the primary product surface. It must remain connected to partner acquisition, merchant supply, supplier availability, RUBI Store merchandising, campaign administration and financial reconciliation through explicit contracts. These are distinct login experiences over shared, permissioned commerce capabilities—not one shared dashboard.

## 2. Login responsibilities and permitted connections

| Domain | Owns | May contribute to |
|---|---|---|
| Consumer final | Preferences, searches, views, saves, purchase declarations, own account and consent | Personalization, demand signals, first-party funnel |
| Partner | Approved storefront, referral links, product grants, campaigns, attributed acquisition and eligible sales view | Consumer acquisition, partner merchandising, referral analytics |
| Merchant / retailer / logistics | Authorized merchant catalog, availability, wholesale offers, quotes and fulfillment data | Consumer catalog, supply opportunities, local availability |
| Supplier / RUBI Store operations | Supplier catalog, supplier cost, B2B terms, retail terms, stock and fulfillment constraints | RUBI Store and merchant sourcing |
| Shadow Master administration | Approvals, agreements, product grants, campaign governance, audit and reconciliation | All domains under least-privilege controls |

Consumer UI must never expose supplier cost, B2B price, another merchant's private stock/terms, customer identities acquired by a partner, or administrative controls.

## 3. Partner-acquired consumer: future eligible purchases

### Intended commercial outcome

A partner may acquire a new consumer through an approved referral journey. During the valid acquisition window, that consumer may later buy a different RUBI Store product—not only the originally advertised product—and the originating partner may receive the commission **only when the purchased product is explicitly eligible for that partner and every commercial/evidence condition is satisfied**.

This is not a blanket commission on every future purchase.

### Decision requirements

At the trusted commercial decision point (first-party order creation or trusted provider-report reconciliation), the server must resolve:

1. Authenticated customer identity, never a customer ID supplied by the browser as authority.
2. The immutable first-touch acquisition record and its valid 90-day window.
3. The originating partner's current approved status and active agreement.
4. The exact purchased catalog identity as `catalog_type + product_id`; UUID alone is insufficient.
5. An active product grant for that partner covering the purchased item at the applicable commercial decision time.
6. The applicable agreement/commission terms and effective revision.
7. Reliable order/payment evidence and idempotency/deduplication requirements.

If all requirements pass, the existing partner-sale evidence and commission workflow may be used according to its contract. If the provider report cannot identify the customer or otherwise establish a trusted link to the acquisition, attribution remains unverified and no automatic commission is created.

### Attribution precedence is a release blocker

The current acquisition record is immutable first-touch and binds one partner. It does not define conflicts involving a later partner, coupon, product-specific referral, assisted sale or marketplace attribution.

Before enabling cross-product commission, Shadow Master must approve a deterministic precedence policy. At minimum it must define first-touch vs last eligible touch, product-level override, multiple-partner conflict, grant revocation, agreement changes, expiry and assisted-sale treatment. Until then, do not infer a commission from customer acquisition alone.

### Existing implementation boundary

- `hub_partner_customer_acquisitions` records first-touch acquisition for 90 days; it is not a sale, order, payment or commission.
- `hub_partner_referral_links` and `hub_partner_product_grants` are product-scoped.
- `hub_partner_confirmed_sales` remains the existing evidence-backed partner sale source.
- Do not create a duplicate acquisition, commission, confirmed-sale or payout ledger.
- The current manual sale reconciliation path is not proof of a provider API/webhook and must not be described as automatic provider confirmation.

## 4. RUBI Store, partner storefront and consumer discovery

A product can be eligible for multiple distribution surfaces, but each surface must use its own authorization:

- RUBI Store consumer catalog: approved retail product, consumer-visible price, availability, delivery conditions and verified destination.
- Partner storefront: only products with an active grant and active referral link for that partner; each product link retains its own referral code.
- Consumer feed/Loja Story: recommendation eligibility based on consumer relevance plus product publication, availability, region, price freshness and campaign rules.
- Merchant portal: only merchant-owned or explicitly authorized catalog and supply information.

The partner's acquired customer relationship and the partner's product grant are separate facts. A partner acquisition does not itself grant the partner every RUBI product; a grant does not itself prove that a customer was acquired by that partner.

## 5. Supplier / marketplace / TikTok Shop sourcing and merchant opportunities

Treat external marketplaces and social-commerce channels as potential product discovery or sourcing inputs, not as automatically accessible supplier APIs.

For every source, verify official access, authorization, permitted fields, update cadence, product rights, price/stock reliability, destination rules and export/API terms before automation. If official integration is unavailable, use a permitted manual/import workflow and label freshness/source accurately.

Separate these values:
- supplier cost / wholesale price (restricted commercial data);
- merchant B2B price and minimum quantity;
- RUBI retail price;
- consumer total payable (product + shipping + applicable fees - eligible discounts);
- marketplace displayed price and affiliate destination;
- partner commission basis.

Merchant opportunities may present supplier product, verified cost range, minimum order, estimated logistics, suggested retail range and estimated gross margin to the authorized merchant. Never expose supplier cost or merchant-only terms to consumers or unrelated partners. Suggested margin is an estimate, not guaranteed profit.

## 6. Consumer recommendation and demand-to-supply loop

The consumer algorithm may use permitted first-party signals such as declared interests, search, product views, video engagement, saves, price preferences, offer responses, purchase declarations and verified purchase events. It must distinguish declared/pending purchase from verified sale.

A safe demand-to-supply loop:
1. Detect aggregate unmet demand (searches with no relevant available result, repeated requests, out-of-stock interest).
2. Aggregate and minimize data; do not reveal an individual consumer's identity to merchants or partners.
3. Create a sourcing opportunity for authorized RUBI operations/merchants.
4. Evaluate supplier price, stock, quality, delivery, returns, rights and margin.
5. Approve the product into the correct typed catalog.
6. Re-evaluate consumer relevance and publish only when retail conditions are competitive and truthful.

Do not use private partner or merchant data as consumer recommendation features unless the data is authorized, accurate and appropriate for that purpose.

## 7. Shared event and audit contract

Cross-login events should carry stable identifiers where applicable: event ID/idempotency key, actor role, catalog type + product ID, campaign ID, partner/referral reference, merchant/supplier reference, source channel, occurred/received timestamps, consent/processing basis and audit correlation ID.

Never include passwords, payment credentials, unnecessary personal data or customer PII in UTM parameters. Keep consumer-visible event language distinct:
- viewed / clicked / redirected;
- purchase declared / awaiting evidence;
- sale verified / reconciled;
- commission calculated / payable / paid.

Each transition must be authorized and auditable. A failed lookup must not be displayed as zero sales or zero customers.

## 8. Required acceptance tests before release

- Partner A acquires Consumer X through an approved referral link; first-touch is recorded once.
- Consumer X buys a different RUBI Store product with an active grant for Partner A; trusted order/customer matching resolves the acquisition and applies the approved rule once.
- Consumer X buys a product without Partner A's grant; no unsupported commission is created.
- A second partner link, coupon or marketplace attribution conflicts; approved precedence is applied deterministically and audited.
- Grant/agreement/partner is revoked or expires before the decision point; result follows the approved hold/reject policy.
- Duplicate report rows/import retries cannot duplicate a confirmed sale or commission.
- Missing customer/order identity in external evidence remains unverified.
- Supplier cost and merchant-only terms never appear in consumer or unauthorized partner responses.
- Merchant A cannot read Merchant B's private products, costs, quotes or stock.
- Consumer A cannot read Consumer B's private profile, purchases or declarations.
- `hub_products` and `products` remain distinct even if UUID values collide.
- Seasonal campaigns can include products from authorized sources without changing catalog ownership or attribution rules.

## 9. Delivery sequence

1. Preserve this contract and map each requirement to existing code, schema and tests.
2. Define and approve attribution precedence (especially cross-product eligibility and later partner conflicts).
3. Verify the canonical customer/order reference available from first-party checkout or provider reports.
4. Build a read-only resolver and decision-table tests before changing commission writes.
5. Only then design a migration through the established Supabase migration workflow, after ordered migration reconciliation and disposable-database tests.
6. Extend merchant sourcing surfaces only after catalog ownership, source permissions and supplier-data access are verified.
7. Run consumer, partner, merchant and Shadow Master isolation E2E on the same final commit.

**No production migration or financial write is authorized by this document.**
