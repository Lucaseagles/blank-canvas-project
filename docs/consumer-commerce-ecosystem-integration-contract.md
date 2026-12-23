# Consumer commerce ecosystem integration contract

Status: architecture contract for the consumer-first implementation. This document does not claim that merchant, partner-tree, supplier, or TikTok Shop API integrations are already live.

## Product boundary

RUBI has one identity and shared infrastructure, with three distinct commercial journeys:
- Consumer: discovery, comparison, favorites, content, pre-checkout and purchase follow-up.
- Merchant: future B2B sourcing journey for local stores, with wholesale price, minimum quantity, stock, freight, lead time and supplier reliability.
- Partner: future audience/referral journey, with approved partner identity, referral links, campaign context, eligible products and reconciled commercial results.

A route, campaign tag, video, referral code or pre-checkout URL is context, never an authorization grant. Permissions come from the authenticated identity and server-side commercial profile/grants.

## Consumer acquisition and identity

1. A consumer may browse without an account.
2. Signup is requested contextually (favorite, saved preferences, or a feature that needs an account).
3. The auth callback preserves a validated internal return path and permitted campaign/referral context.
4. A partner referral is bound separately from a consumer-to-consumer referral. The first-touch acquisition rule is not a payment confirmation.
5. One consumer identity can later request partner or merchant access; approval creates/activates the corresponding commercial permission without creating a duplicate person identity.

## Partner tree and partner-specific pre-checkout

The future partner tree must be an explicit, auditable relationship graph. It must not infer a parent from a UTM, a consumer referral, a campaign label, or a checkout return.

Each partner link/pre-checkout needs its own validated context:
- partner profile and approved status;
- referral-link ID/code and active state;
- eligible product and active product grant;
- campaign/publication context when applicable;
- consumer's return path and stable journey/attempt reference;
- explicit attribution policy (first touch, eligible window, and conflict handling).

A child partner relationship, if enabled by commercial policy, must be created by an approved invitation/acceptance flow and stored as a distinct relationship. It must not silently overwrite the original consumer acquisition or manufacture a commission. Commission and payout remain outside the consumer discovery algorithm and require a reconciled, confirmed provider sale plus a registered commercial agreement.

**Current limitation:** partner-specific RUBI Store checkout intentionally remains closed until an official provider link and attribution mechanism are independently verified. The current checkout-readiness function does not fall back to a direct supplier checkout when a partner code is present.

## Product and video distribution across B2C and B2B

One video can be relevant to multiple audiences, but audience relevance does not make its linked catalog item interchangeable:
- Consumer surface: retail offer, consumer price, delivery terms, coupons/benefits actually applicable to that consumer, and consumer checkout readiness.
- Merchant surface: wholesale/supplier offer, unit cost, minimum order, case/lot quantity, stock, freight, delivery lead time, and estimated resale margin only when the required cost and price inputs are verified.

A TikTok/TikTok Shop, Shopee, Mercado Livre, Instagram or other source label identifies content origin only. It does not prove that RUBI has an official API, product feed permission, affiliate attribution, order access, or permission to republish. Use official APIs/permissions or owner-authorized content; never scrape or claim live Shop data without evidence.

The current public video feed combines native RUBI videos and active bridge-video records for discovery. Bridge videos currently reference Marketplace products. The consumer personalized product feed currently queries the Marketplace `products` catalog; RUBI Store `hub_products` are surfaced through separate editorial/storefront sections and product pages. Do not describe this as one unified cross-catalog recommendation algorithm yet.

The planned dual-catalog video association must preserve typed references (`products` versus `hub_products`) and must be separately reviewed/deployed before it is treated as live.

## Consumer recommendation principles

The consumer feed may combine:
1. Explicitly selected interests (highest priority, consent-based).
2. Relevant products and videos.
3. Related discovery.
4. A controlled exploration slice to prevent a narrow filter bubble.

Ranking should consider only evidence available for the relevant catalog: valid current price, valid reference price, total landed price when freight is available, offer eligibility, stock/availability, seller/supplier quality, freshness, video engagement quality, and explicit user interest. Missing inputs are unknown, not zero-cost or a reason to invent a score.

Do not let a high engagement score override unavailable stock, invalid checkout, unsafe seller status, or misleading pricing. Avoid repeatedly showing the same item and preserve a fair discovery allocation.

## Event and evidence boundaries

Keep these concepts separate:
- view/click/video engagement: observed interest;
- referral/acquisition: source relationship under the configured attribution rule;
- pre-checkout/checkout redirect/return: observed shopping journey;
- consumer purchase declaration: user-provided statement;
- provider order/payment settlement/refund: confirmed commercial evidence only when matched to a trusted provider record.

No consumer-facing copy may call a return marker, click, declaration, or partner referral a confirmed sale.

## Current implementation vs future work

Already present in the codebase (not all necessarily deployed in production):
- consumer login callback preserves internal return path and audience;
- separate partner acquisition binding and consumer referral processing;
- product pre-checkout and observed journey events;
- active-supplier/verified-checkout checks for RUBI Store products;
- native + bridge video discovery;
- explicit-interest-first Marketplace product feed and feed-mix planner.

Still requires future implementation/review:
- explicit partner tree relationship and governance;
- partner-specific verified checkout/attribution with provider evidence;
- merchant wholesale offer ingestion and resale-margin calculator;
- one typed multi-catalog video-product association on the mainline and production;
- cross-catalog consumer recommendation ranking (Marketplace + RUBI Store + video);
- official TikTok Shop API/permissions and any source-specific commerce integration;
- end-to-end tests across all three journeys after their separate login phases are completed.

## Integration test scenarios to preserve

1. Consumer opens a partner product link, registers, returns to the same product, and partner context remains attached without granting partner permissions.
2. The same consumer later applies to become a partner; identity is reused, but approval and commercial agreement are required before partner tools activate.
3. An approved partner's child referral is recorded only through the explicit tree invitation/acceptance policy; the original consumer acquisition is not overwritten.
4. A video linked to a retail Marketplace item is not accidentally treated as a wholesale supplier SKU.
5. A merchant-facing offer cannot appear with consumer pricing semantics; B2B margin requires valid wholesale cost, resale price, freight and order quantity.
6. A checkout return or consumer purchase declaration never increments confirmed sales or partner commissions.
7. Missing provider API/webhook/CSV evidence keeps payment status unknown and blocks automatic settlement.
