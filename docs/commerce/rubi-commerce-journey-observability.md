# RUBI Eagles — Commerce Journey & Financial Evidence Contract

Status: implementation contract for Sprint 256; design only. No production schema, checkout behavior, prices, payment flow, or provider integration is changed by this document.

## 1. Decision

RUBI is the system of customer journey orchestration, product presentation, cart intent (once a first-party cart is implemented), commercial attribution, and financial visibility. The actual payment may happen outside RUBI. RUBI must never pretend it can observe an external checkout after the customer leaves unless a verifiable signal returns.

The algorithm is the intelligence layer: it interprets permitted, instrumented events and recommends actions. It is not the source of financial truth. The canonical order, evidence, reconciliation, and financial ledger are separate layers.

## 2. Verified current-state baseline

The connected Supabase project `heartful-helper-box` currently has:
- `analytics_events` with `user_id`, `anonymous_id`, `session_id`, `event_type`, `event_name`, `product_id`, `category_id`, `campaign_id`, `source`, `metadata`, and `created_at`.
- Existing product catalogs `hub_products` (RUBI/supplier catalog) and `products` (marketplace/affiliate catalog), with product identifiers, titles, images, prices and destination fields.
- Partner referral links and visits, including visit token and pre-checkout viewed timestamp.
- `hub_partner_confirmed_sales` for partner-attributed sale records and payment evidence fields.
- Existing RUBI pre-checkout currently revalidates an approved external HTTPS destination, emits `RUBI_PRECHECKOUT_CONTINUE` as an external checkout intent, then redirects the browser to that destination.
- No public table matching a first-party cart, universal RUBI order, purchase, or checkout session was found in the inspected database. Code search also did not find a persistent cart implementation.

Important: the existing RUBI pre-checkout is an internal orchestration/review step, not a payment processor or proof that a completed order exists. It does not collect card data or control the external provider's order state.


## 2.1 Verified catalog and partner schema details

A read-only inspection of the connected `heartful-helper-box` database confirms the two catalog domains must remain explicitly typed in cart and order items:

- `hub_products` (RUBI/supplier catalog): UUID, supplier ID, title, description, image URL, category, SKU, active flag, retail price, supplier cost, B2B price/minimum quantity, checkout URL/verification and revision.
- `products` (marketplace/affiliate catalog): UUID, title, description, image array, category ID, marketplace ID, external product ID, affiliate URL, current/previous price, discount, status and offer metadata.

Both domains use UUID identifiers, so an item reference must be the pair `catalog_type + product_id`; a bare UUID is not a sufficient catalog discriminator. Snapshot the selected title, image, displayed price, currency, marketplace/supplier and destination at cart/order time. Never expose supplier cost to consumers or partners unless an explicit authorized commercial view permits it.

Partner attribution already has a useful relational base:
- `hub_partner_referral_links` references `commercial_profiles` and `hub_products`; it has a unique code and a unique partner/product pair.
- `hub_partner_referral_visits` references the referral link and may retain a visit token, publication reference and pre-checkout viewed timestamp.
- `hub_partner_confirmed_sales` references the referral link, records external order ID, source, gross amount, commission percentage/amount, confirmation timestamp, provider and payment evidence reference/verification timestamp. A unique constraint on `source + external_order_id` already prevents duplicate external order references within a source.

This existing confirmed-sales table should remain the partner-sale evidence domain. A future canonical order may reference it when a reliable match exists; do not copy its rows into a second commission source or count the same sale twice.

RLS is enabled on the inspected catalogs and partner tables. The read-only policy inventory showed explicit public/owner policies on `products`, but did not return policies for `hub_products`, referral links/visits or confirmed sales. Treat this as an access-control review gate, not proof of exposure or intended access: inspect grants, security-definer RPCs and service-role paths before adding cart/order policies. Do not weaken RLS or create broad authenticated policies to make the cart work.

## 3. Four distinct records

Never collapse these into one "sale" record:

1. **Behavior event** — view, search, favorite, cart add/remove, checkout intent, outbound click, return to app. Useful for algorithm and funnel analysis; may be missing, duplicated, delayed, blocked by browser settings, or client-tampered.
2. **Commercial order** — a first-party RUBI order snapshot or an external order reference obtained from a reliable source. Records items, quantity, displayed price, currency, source channel, and attribution. Order creation alone is not payment.
3. **Payment evidence** — external statement/export, provider confirmation, verified receipt/order status, or documented authorized manual review. Store evidence provenance, reference, timestamp, actor/method and checksum where relevant.
4. **Financial entry/settlement** — amount actually received/settled or externally paid, fees, refunds, chargebacks and commissions. Must reconcile to evidence and use immutable compensating entries for corrections.

## 4. Journey event taxonomy

Use stable, versioned event names and safe metadata. Suggested taxonomy for the implementation stage:

- Discovery: `RUBI_PRODUCT_IMPRESSION`, `RUBI_PRODUCT_VIEW`, `RUBI_SEARCH_SUBMITTED`, `RUBI_FAVORITE_ADDED`.
- Cart (only after persistent first-party cart exists): `RUBI_CART_CREATED`, `RUBI_CART_ITEM_ADDED`, `RUBI_CART_ITEM_QUANTITY_CHANGED`, `RUBI_CART_ITEM_REMOVED`, `RUBI_CART_VIEWED`.
- Checkout: `RUBI_CHECKOUT_STARTED`, `RUBI_CHECKOUT_REVIEWED`, `RUBI_EXTERNAL_CHECKOUT_REDIRECTED`.
- Return: `RUBI_EXTERNAL_CHECKOUT_RETURNED`, `RUBI_ORDER_REFERENCE_SUBMITTED`, `RUBI_PURCHASE_EVIDENCE_ATTACHED`.
- Reconciliation: `RUBI_ORDER_MATCH_SUGGESTED`, `RUBI_ORDER_MATCH_CONFIRMED`, `RUBI_ORDER_MATCH_REJECTED`, `RUBI_PAYMENT_SETTLED`, `RUBI_REFUND_RECORDED`.

Each event should include where applicable: schema_version, event_id/idempotency key, occurred_at, received_at, authenticated user or pseudonymous session reference, product/order/cart reference, quantity, displayed price snapshot, currency, channel, provider/marketplace, campaign, partner referral ID, attribution method, consent/processing basis, and source. Do not store card data, passwords, full payment credentials, unnecessary personal data, or raw sensitive provider payloads.

The taxonomy is a design contract, not a claim that all these events are already implemented.

## 5. Source and attribution model

Every product journey carries a canonical channel:
- `rubi_store` — first-party RUBI store.
- `marketplace_affiliate` — external marketplace product link.
- `partner_referral` — approved partner's tagged RUBI journey.
- `supplier_external` — supplier-hosted checkout.
- `other_external` — reviewed external destination.

Attribution should preserve first-touch and last eligible touch separately, plus the selected commercial rule. Do not silently overwrite one with the other. A partner commission is credited only under the partner agreement and after the required sale evidence is confirmed.

For outbound links, use a RUBI redirect/visit record before leaving the app where technically appropriate. The redirect record proves that RUBI sent a visitor to a destination; it does not prove that the destination accepted an order or payment.

If the external provider does not support a unique partner link, coupon, exportable attribution, order reference, or other independently verifiable signal, the result remains `attribution_unverified` and must not generate an automatic commission.

## 6. External checkout observability without APIs

No Kairos or marketplace API is assumed. Each source has a declared observation mode:
- `first_party`: RUBI records its own cart/order state.
- `redirect_only`: RUBI proves a click/redirect, not external checkout completion.
- `customer_return`: customer returns with an external order reference or evidence; initially unverified.
- `manual_review`: authorized operator checks evidence and records a decision with actor/time.
- `report_import`: provider/marketplace export is imported, validated, deduplicated and reconciled.
- `official_integration`: only enabled after official documentation, authorization, credentials and tests exist.

A return URL parameter alone is not payment proof; it can be copied or forged. A screenshot or customer-submitted receipt is a claim until reviewed. A marketplace commission report may confirm affiliate earnings without revealing the buyer's full order; report only the fields actually present. Keep gross order value, affiliate commission, seller settlement and RUBI cash receipt separate.

## 7. First-party cart and order design (future implementation)

Before implementing the cart, agree the following model:
- `rubi_carts`: owner user or anonymous session, status, currency, revision, timestamps.
- `rubi_cart_items`: cart, catalog type + product ID, quantity, immutable display snapshot (title, image reference, unit price, currency, supplier/marketplace, destination classification), added/updated timestamps.
- `rubi_orders`: canonical RUBI order ID, user/session, source, status, currency, subtotal/discount/shipping/tax/total snapshots, attribution snapshot, created_at. No payment status inferred from order creation.
- `rubi_order_items`: immutable item snapshots; never rely on current catalog price/image to reconstruct a past purchase.
- `rubi_order_events`: append-only state/event history with actor/source, idempotency key and evidence reference.
- `rubi_external_order_refs`: provider/marketplace, external order reference, source link/partner attribution, verification state and evidence.
- Cart-to-order conversion is atomic and idempotent. Cart changes after order creation cannot mutate the order snapshot.

This model must be reconciled with existing catalogs and partner records before migrations. Do not duplicate the specialized partner confirmed-sale table; link its confirmed records to canonical orders/financial entries where a reliable mapping exists.

## 8. Algorithm contract

The algorithm may use permitted events to:
- rank and recommend products;
- detect high-intent sessions (repeated views, cart additions, checkout starts);
- identify abandoned first-party carts;
- compare channel/product funnel performance;
- suggest campaign and creative adjustments;
- flag unusual click/order/evidence mismatches for review.

The algorithm must label each output as observed, estimated, or confirmed. It cannot infer an external purchase solely from time-on-page, a click, a redirect, an app close, a return URL, or a recommendation response. Do not create fake urgency, fake social proof, or synthetic sales.

## 9. Dashboard definitions

### Shadow Master — global
- Product views, cart adds, first-party carts, checkout starts and outbound redirects (behavior funnel).
- First-party orders created and external order references received (commercial funnel).
- Orders with evidence pending review, confirmed external orders, refunds/disputes.
- Gross order value, external affiliate commission, provider-confirmed amount, settled cash, receivables, expenses, fees, partner commissions and payouts as separate metrics.
- Channel/provider coverage and last import/reconciliation time.
- Drill-down from every total to source records and evidence.

### Partner — own scope only
- Visits/clicks attributed to their approved links.
- Orders attributed under the agreement, separated into pending/unverified/confirmed/reversed.
- Commission base, percentage and agreement revision snapshot.
- Commission pending/eligible/held/paid and payout allocations.
- No global Master financials, other partners' data, supplier costs or private audit notes.

### Consumer
- Own cart and order history, if authenticated or securely linked to an anonymous session.
- Clear status wording: "checkout opened", "order reference submitted", "awaiting verification", "confirmed", "cancelled/refunded".
- Never imply a purchase is complete until the evidence state supports it.

## 10. Privacy, audit and data quality

- Instrument only events necessary for product, security and commercial operations; disclose tracking and honor applicable LGPD rights, consent and retention requirements.
- Anonymous IDs are pseudonymous, not proof of identity. Do not silently merge devices or infer a person's identity.
- Owner analytics access is restricted. Partner access is strictly scoped to that partner's approved records.
- Client-generated events are untrusted observations. Validate server-side references and never let clients set payment-confirmed or settled statuses.
- Deduplicate with stable event IDs where available; tolerate retries and out-of-order delivery.
- Snapshot prices and product descriptors at cart/order time. Store currency explicitly and use decimal/numeric amounts.
- Keep an audit trail for manual verification and corrections; never overwrite the original evidence or delete financial history.
- Provide event retention, deletion/anonymization and export processes consistent with the declared privacy policy and legal requirements.

## 11. Delivery gates

1. Inventory and reconcile catalog IDs, current partner attribution and finance tables.
2. Create migration through the repository's supported Supabase CLI workflow; review RLS, grants, constraints, indexes and RPC privileges before application.
3. Implement persistent cart and immutable item snapshots; test anonymous/authenticated ownership and concurrency.
4. Implement first-party order creation and idempotent order events; keep payment status separate.
5. Instrument outbound redirect and return paths without treating them as paid orders.
6. Add report-import/manual-evidence workflow with duplicate detection and review queue.
7. Project confirmed orders and existing partner sales into the finance center without double counting.
8. Build Master and partner dashboards from reconciled sources.
9. Run role-isolation, LGPD/privacy, idempotency, concurrency, reversals, TypeScript, lint, build, CI and browser tests.

No migration is applied to production by this specification. Provider integration stays disabled until there is official documentation and a verifiable mechanism.


---

# Sprint 383 — authoritative order declaration, UTM and administration amendment

**This amendment supersedes earlier target-state statements in this document where they conflict.** It is a design/implementation contract; it does not assert production deployment or live provider integration.

## 12. Repository migration versus production deployment

The current repository main branch contains `supabase/migrations/20261211120000_rubi_commerce_spine.sql`, which defines `rubi_carts`, `rubi_cart_items`, `rubi_orders`, `rubi_order_items` and append-only `rubi_order_events`. Therefore older statements in this document that say the repository has no commerce spine are stale and are superseded.

This does **not** prove those tables are deployed in production. The previous read-only production baseline reported migration history ending at `20261118001747`, before the Sprint 382 migration. All migrations after that production head must be reconciled in timestamp order, reviewed and deployed through the approved process before any production feature relies on these tables. No production write or migration is authorized by this amendment.

The Sprint 382 schema is not automatically suitable for the Sprint 383 return-declaration flow:
- `rubi_orders.user_id` is NOT NULL and references `auth.users`; guest/anonymous order declarations are not supported by this schema as written.
- Current order statuses are `draft`, `pending_payment`, `redirected`, `cancelled`, `expired`; none means consumer-declared purchase, provider-matched, paid, refunded or fulfilled.
- The cart model supports multiple catalog items and marketplace items, while the approved V1 commercial purchase journey remains **one HUB product → one RUBI pre-checkout → one external provider checkout**. Do not turn this cart into a multi-product Kairos checkout or bypass the canonical `RubiPreCheckout` journey.
- Browser roles have SELECT-only access; trusted server operations use service role. Existing RLS/policies must be tested against the deployed schema, not assumed from migration text.

Before implementation, inspect migration order, production drift, constraints, indexes, grants, RLS, auth ownership and the actual pre-checkout redirect/callback. Do not create a parallel order/declaration table merely because the current schema lacks a required field. Prefer extending the canonical order/event model only after the exact gap and safe migration path are proven. If guest order tracking is required, design a secure opaque, hashed, revocable guest capability with rate limits and no enumerable IDs; do not weaken `user_id` or expose records by guessable reference. Until that capability exists, require sign-in to save a declaration to Meus pedidos while keeping product browsing and checkout access optional.

## 13. Sprint 383 — voluntary purchase declaration

On a valid return to RUBI after an external checkout redirect, offer a small dismissible prompt, with frequency control:

> Você realizou sua compra? Confirme para acompanhar seu pedido.

- **Sim, quero acompanhar minha compra:** authenticated consumer submits a declaration associated server-side with the original checkout/order context, HUB product, referral link, partner code, campaign and preserved UTM snapshot.
- **Ainda não comprei:** dismiss; do not create a declaration.
- Returning to RUBI, clicking the button, a return URL, partner claim or UTM is not proof of an order or payment.
- A declaration is labeled **Declaração recebida — aguardando confirmação financeira**. It is never a confirmed sale, commission or fulfillment event.
- Any external order number supplied by the consumer remains unverified until matched to provider evidence.
- No unnecessary CPF, card data or payment credentials. Partner views must not expose consumer PII.

The declaration endpoint must derive user, product, referral and campaign from a validated server-side journey context, not browser-supplied IDs. It must be idempotent and rate-limited. The prompt is optional and must not block browsing or checkout.

## 14. Four product areas, shared canonical sources

These are navigation/workflow areas, not four separate databases:
1. **RUBI Orders:** consumer declarations, external order references and Meus pedidos timeline.
2. **RUBI Sales:** global and partner-scoped financial projections over canonical confirmed records.
3. **RUBI Intelligence:** first-party funnel, referral, UTM and campaign attribution.
4. **RUBI Reconciliation:** Shadow Master-only provider report intake, validation, matching, exceptions and audit.

Reuse the existing pre-checkout, partner profiles, agreements, product grants, referral links/visits, `analytics_events`, `rubi_orders`/events only after production/schema verification, `hub_partner_confirmed_sales` and existing audit/commission workflows. Do not duplicate partner/acquisition, confirmed-sale, commission or payout ledgers. Preserve `hub_products ≠ products` and first-touch 90 days; acquisition ≠ sale.

## 15. Kairos UTM and report evidence boundary

A manual user test established that UTM data appeared in the tested Kairos order/request record. This proves visibility for that tested path only. It does not prove an API, webhook, automatic report delivery, email automation, payment callback or complete preservation on every checkout route.

RUBI should generate a stable, non-PII partner attribution code and map approved values into UTM fields where Kairos accepts them. For example, source and medium describe traffic, campaign identifies the campaign/product, and content can carry the stable partner code or creative variant. Never put customer PII in UTM values.

UTM is attribution metadata, not a payment event or notification channel. Until an official return mechanism is documented and tested, import only a provider report/export that the operator can actually obtain. Do not claim CSV/XLSX support until the real file structure is inspected.

## 16. Reconciliation and status truth

The first import workflow is Shadow Master-only and must include preview, explicit column/status mapping, validation, content hash/batch provenance, idempotent deduplication, exact external order ID matching, UTM/partner attribution matching, ambiguity review and append-only audit. Reimporting the same report cannot create duplicate sales. Preserve original provider status and map it only when documented.

Keep separate dimensions:
- consumer declaration: none / declared-awaiting-reconciliation / linked;
- provider financial state: unknown / pending / paid-settled / failed / cancelled / refunded / partially-refunded;
- fulfillment: unknown / preparing / shipped-in-transit / delivered;
- reconciliation: unmatched / suggested / matched / manual-review / rejected.

Only provider-reported or authorized verified evidence can update financial state. Only a source that actually reports fulfillment can update shipping state. Do not infer net revenue without known fees, discounts and refunds. Show shipping separately. Pending declarations and unmatched orders never enter confirmed revenue or payable commission.

## 17. Delivery and release gates

1. Reconcile all pending migrations from the verified production history head and confirm deployed tables/RLS/grants read-only.
2. Map current pre-checkout, referral visit, partner sales summary, admin reconciliation and audit sources to screens.
3. Implement authenticated consumer declaration/Meus pedidos against the canonical schema; add secure guest capability only as a separately reviewed requirement.
4. Implement actual available provider report import with preview, validation, idempotency, exception review and audit.
5. Build separate Shadow Master and partner projections over the same canonical facts, with server-enforced scope.
6. Test cross-partner isolation, consumer ownership/IDOR, forged declarations, duplicate taps/imports, refunds, status mapping, audit atomicity and financial calculations.
7. Run TypeScript, lint, build, E2E and all required CI gates on the same HEAD. Feature flags remain off until gates pass.

No claim of production availability, automatic Kairos integration, payment confirmation or fulfillment may be made without matching deployed/runtime evidence.


## 18. Sprint 383 correction — cart/order spine is repository-only and not the approved checkout

The Sprint 382 migration creates a generic cart capable of multiple items and both catalog types. This is not approval to launch a multi-item RUBI/Kairos checkout. The commercial V1 remains one HUB product → existing RUBI pre-checkout → external provider checkout. Do not wire the generic cart into that path without a separately approved product decision.

The production read-only reconciliation recorded in `docs/coverage/sprint-383-production-readonly-reconciliation-2026-12-15.md` confirms 219 deployed migrations ending at `20261118001747`; the repository contains 60 newer migration files, including the commerce spine. The production public schema inspection did not find `rubi_orders` or its related tables. Therefore:
- the migration is present in GitHub main, not proven deployed to production;
- no production order feature may depend on it yet;
- no production migration may be applied selectively before the full 60-file ordered reconciliation;
- no declaration UI should claim it can persist to production before schema deployment and runtime verification.

The migration's `rubi_orders.user_id` is required and references `auth.users`; it does not support anonymous/guest order declarations. Its status constraint is limited to draft, pending_payment, redirected, cancelled and expired. It does not contain the Sprint 383 declaration, paid/refund or fulfillment lifecycle. Do not imply otherwise. Authenticated Meus pedidos can be designed on this spine only after migration deployment and authorization tests; guest continuity needs a separately designed secure capability or an explicit sign-in requirement for saving the declaration.

The current migration defines `rubi_carts` as a generic multi-item structure. Do not add a second cart, order or declaration table to work around these gaps. First prove whether the existing order/event model can be extended safely after production migration reconciliation. Preserve the existing canonical pre-checkout, partner attribution and confirmed-sale path.


## 19. Sprint 383 — canonical event contract for the RUBI Eagles ecosystem

This section defines the event model that the application must capture and interpret. Existing `analytics_events` is the current first-party event source identified in the repository/production audit; this contract does not claim that every event below is already emitted by every screen. Implementation must reuse the existing event source where it fits, add only the missing event names/metadata through reviewed migrations, and avoid a second analytics/event ledger.

### 19.1 Common event envelope

Every first-party event should use a consistent envelope, adapted to the existing `analytics_events` columns:
- `event_name` / `event_type`: stable, versioned taxonomy name;
- `user_id`: authenticated actor when available; null for anonymous actor only where the current schema and policy permit;
- `anonymous_id` and `session_id`: pseudonymous identifiers, not names/emails/phone numbers;
- `product_id`: canonical HUB product ID for the commercial journey;
- `campaign_id`: campaign ID where applicable;
- `source`: trusted event origin (consumer_app, partner_portal, admin, precheckout, provider_import);
- `metadata`: allowlisted event-specific fields only;
- `created_at`: server timestamp where the event is security- or finance-relevant.

The server must derive authenticated user, role, partner profile, product grant and referral relationship from trusted session/database state. Browser-supplied partner IDs, amounts, payment status, commission, customer identity or provider status are not trusted. Include a correlation/journey ID and stable referral-link ID in metadata where supported. Do not put PII, secrets, payment data, free-form form contents or raw query strings into analytics metadata.

### 19.2 Consumer journey events

Use these canonical event names (or map existing names to them without double-counting):

| Event | Meaning | Financial meaning |
|---|---|---|
| `storefront_viewed` | Consumer opened a partner storefront | Traffic only |
| `product_offer_viewed` | Consumer viewed a HUB product offer | Interest only |
| `precheckout_viewed` | Pre-checkout was rendered and visible | Funnel entry |
| `precheckout_interaction` | Consumer used an approved non-sensitive pre-checkout control | Engagement only |
| `precheckout_exit_observed` | App observed route/page exit or hidden state | Exit signal, not proof of abandonment |
| `checkout_cta_clicked` | Consumer requested to continue to external checkout | Intent only |
| `checkout_redirect_started` | RUBI initiated external provider navigation | Outbound attempt |
| `checkout_redirect_result` | Client/server observed navigation success or failure where measurable | Technical outcome, not payment |
| `external_checkout_returned` | Consumer returned to RUBI with a valid, correlated return context | Return only, not purchase proof |
| `purchase_declaration_submitted` | Authenticated consumer voluntarily declared purchase | Awaiting reconciliation |
| `provider_order_matched` | Provider order matched to the journey using verified source data | Reconciled order identity, not necessarily paid |
| `provider_payment_settled` | Provider evidence confirms paid/settled state | Eligible confirmed financial event |
| `provider_order_cancelled` / `provider_refund_recorded` | Provider evidence confirms cancellation/refund | Financial reversal/state update |

Do not fire both legacy and canonical events for one action unless a documented compatibility adapter deduplicates them. A view should be recorded once per meaningful page/session exposure, with documented debounce. Avoid recording every keystroke, mouse movement, field value, or sensitive input.

**Exit interpretation:** a browser cannot reliably prove that a person deliberately “left” a page. Record explicit navigation/back/close where observed as an exit signal; use visibility/page lifecycle as an observed signal only. A timeout-based abandonment is a derived metric with a disclosed threshold, not a raw event. Do not claim exact exit certainty.

### 19.3 Partner and merchant operational events

The platform also needs to understand partner work and operational progress, not just consumer clicks. Capture only business-relevant actions, with actor role and scoped entity references:

- `partner_portal_viewed`, `partner_onboarding_started`, `partner_onboarding_step_completed`, `partner_onboarding_submitted`;
- `partner_product_viewed`, `partner_product_access_requested`, `partner_product_grant_approved` / `partner_product_grant_revoked`;
- `partner_agreement_presented`, `partner_agreement_accepted`;
- `partner_referral_link_created`, `partner_referral_link_copied`, `partner_campaign_created`;
- `partner_precheckout_customization_started`, `partner_precheckout_customization_saved`, `partner_precheckout_submitted_for_review`;
- `partner_training_opened`, `partner_training_completed`, `partner_mission_completed`;
- `partner_payout_statement_viewed` and approved support actions where operationally useful;
- corresponding `admin_partner_approved`, `admin_partner_rejected`, `admin_grant_changed`, `admin_agreement_changed`, `admin_link_paused`, `admin_reconciliation_reviewed` and `admin_financial_correction_recorded` audit events.

These events power operational dashboards, onboarding assistance and audit trails. They do not authorize financial state changes. Partner actions are visible to that partner only where appropriate; internal review notes and cross-partner comparisons remain Shadow Master-only. Sensitive admin decisions belong in the existing audit log, not merely analytics.

### 19.4 Attribution and event correlation

At the start of a valid referral journey, snapshot the trusted referral link ID, stable partner code, partner profile ID, HUB product ID, campaign ID, UTM source/medium/campaign/content/term and timestamp. Preserve the existing first-touch acquisition rule and 90-day eligibility. Keep separate:
- first-touch acquisition attribution;
- current-session campaign/UTM touch;
- last observed touch for analytical comparison;
- eventual provider-order match and confirmed-sale attribution.

Do not silently overwrite first-touch attribution with the last click. If an order is matched through Kairos UTM, retain the original provider values and the mapping/version used. An attribution candidate can be reported separately from a financially confirmed sale.

### 19.5 Return experience and communication

The pre-checkout should explain before redirect, in plain language:

> Ao concluir o pagamento na Kairos, volte para esta página da RUBI Eagles. Você poderá informar que realizou a compra e acompanhar a conciliação do seu pedido em Meus pedidos.

After a correlated return, show a calm, optional prompt:

> Você realizou sua compra? Confirme para acompanhar seu pedido.

Actions:
- **Sim, quero acompanhar minha compra** — submits a purchase declaration and creates a pending-reconciliation state only.
- **Ainda não comprei** — dismisses the prompt without creating a declaration.

Provide a persistent route to **Meus pedidos** and avoid repeatedly interrupting the consumer. Frequency limits and dismissal state must be privacy-safe and documented. Never state that the consumer must confirm payment in RUBI for Kairos to process the purchase; confirmation is for RUBI's tracking/after-sales experience, not a condition of payment.

### 19.6 If the consumer never returns

The return prompt improves the likelihood of linking a consumer to their order, but return cannot be assumed or guaranteed. There are two separate matching paths:

1. **Consumer return/declaration:** the consumer returns and declares purchase; RUBI links the declaration to the journey and later reconciles it.
2. **Provider report/UTM:** even if the consumer never returns, a Kairos order export that actually contains the stable RUBI partner code/UTM can identify a candidate partner/product/campaign and match the provider order. Only provider-reported paid status confirms the sale.

If neither a consumer declaration nor provider order evidence arrives, RUBI can still show the first-party funnel event (outbound checkout) and its attribution, but it must not invent an order or confirmed sale. This is why UTM and a verified provider report remain essential fallback evidence.

### 19.7 Dashboard projections and interpretation

- **Shadow Master / global administration:** cross-partner funnel and operational activity; partner behavior; all declarations; provider matches; confirmed sales; refunds; import batches; exceptions; audit and global financial metrics. Enforce owner-only authorization server-side.
- **Partner workspace:** only that partner's visits, pre-checkout funnel, outbound attempts, correlated returns, purchase declarations, provider-matched orders, confirmed sales and agreement-derived commissions. Do not expose other partners or customer PII.
- **Consumer:** own declaration and matched order timeline only.

Every dashboard must distinguish these labels:
- **Visita / interesse**
- **Checkout iniciado / saída para Kairos**
- **Retorno detectado**
- **Compra declarada — aguardando conciliação**
- **Pedido localizado**
- **Pagamento confirmado**
- **Cancelado / estornado**

A partner may see “atribuição identificada” or “pedido declarado” immediately after a correlated return/declaration, with an explicit **aguardando confirmação financeira** label. It must not be shown as “venda confirmada” or added to paid-sales revenue/commission until verified provider evidence or the existing authorized documentary verification path confirms it.

### 19.8 Event quality, privacy and release gates

- Use a documented taxonomy version and event dictionary; validate required fields and allowed metadata per event.
- Use server timestamps for security/financial events; make client-observed events explicitly identifiable.
- Deduplicate retries using event/idempotency IDs; do not count rerenders as new visits.
- Apply RLS and server authorization by scope: Shadow Master global, partner self-only, consumer own data.
- Minimize collection, define retention, honor consent/legal basis and access/deletion workflows; do not build invasive behavioral surveillance.
- Test attribution preservation through partner link → storefront → pre-checkout → Kairos outbound → return; test no-return fallback through an actual provider export; test cross-partner isolation, forged IDs, duplicate events and status boundaries.
- Keep the existing `analytics_events` as the canonical first-party observation source where it fits. Extend it only through reviewed, ordered migrations after production migration reconciliation; do not create a parallel analytics table just for these event names.

**Evidence boundary:** event capture proves only that RUBI observed an action. A checkout redirect is not an order; a return is not payment; a declaration is not payment; UTM is not payment. Confirmed sales, revenue and commission require provider evidence or the existing authorized verified-sale workflow.
