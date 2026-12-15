# RUBI — Unified product pre-checkout, partner attribution and growth engine

Status: architecture and implementation contract for Sprint 382. This document defines the intended behavior; it does not enable the feature, run production migrations, or claim unsupported Kairos capabilities.


## 0. Existing main implementation — reuse before adding schema
The current main branch already implements the canonical individual product pre-checkout. Reuse and extend it rather than introducing a parallel cart/order spine:
- `src/lib/rubi-precheckout.functions.ts` validates the active HUB product, active supplier, price and approved HTTPS destination; partner links are checked against approved profile and active grant. Partner redirect remains blocked until provider-issued attribution is officially verified.
- `src/components/store/RubiPreCheckout.tsx` renders the product review, optional signup invitation, related product discovery, revalidates checkout readiness immediately before redirect, and records funnel events. `RUBI_PRECHECKOUT_CONTINUE` means outbound checkout intent only.
- `src/lib/rubi-partner-precheckout-stage.functions.ts` records pre-checkout view against a previously validated referral visit token.
- `src/lib/rubi-growth-funnel.functions.ts` reports event counts; these are not unique visitors, completed signups, paid orders or revenue.
- Partner first-touch acquisition functions exist in the repository; production availability of the corresponding acquisition table must be reconciled read-only before relying on it.

Therefore no `rubi_carts`, `rubi_orders`, duplicate purchase session, sales ledger, commission ledger or payout ledger should be introduced for V1. A separate persistence object is justified only if a proven lifecycle requirement cannot be represented by the existing analytics/referral/pre-checkout records, and only after schema/catalog reconciliation.

## 1. Non-duplication is a hard invariant

There is one canonical record for each business fact:
- One HUB product record owned and maintained by the RUBI Owner.
- Existing commercial partner profile remains the partner identity.
- Existing partner agreement remains the source of commercial terms.
- Existing product grant remains the authorization to promote a product.
- Existing referral link remains the partner/product attribution identity, extended only if a verified schema gap requires a modality key.
- Existing confirmed-sale record remains the source for reconciled sales and commission snapshots.
- Existing audit log remains the audit trail.

Do not create parallel product catalogs, partner directories, grant systems, referral systems, customer-acquisition systems, sales ledgers, commission ledgers, payout ledgers, or partner-growth databases. Extend/reuse the canonical structures and server workflows. Before any schema change, inspect migrations and production catalog to prove the exact gap.

## 2. Product and catalog boundaries

- `hub_products` is the RUBI-owned commercial catalog used for this pre-checkout flow.
- `products` remains a separate marketplace/discovery catalog. Do not merge the tables or silently reinterpret a marketplace affiliate URL as an Owner-controlled RUBI checkout.
- `Achadinhos` is discovery/content/traffic only. It has no partner checkout, commercial order, commission attribution, or partner sales promise.
- `Loja RUBI` is the commercial area. An eligible HUB product can be shown in the general store and in many partner storefronts without cloning its product record.
- A marketplace product may enter a commercial pre-checkout flow only after an explicit, separately reviewed ownership/provider contract exists.

## 3. Product-level configuration and automatic partner eligibility

The Owner creates/updates one product and configures:
- product publication/availability and verified current price;
- official HTTPS provider checkout destination and approved host;
- the partner modalities this product accepts;
- approved commercial terms using existing agreement rules;
- which pre-checkout content blocks and marketing claims are permitted.

The server evaluates eligible partners using existing commercial profiles, approval state, active agreement, product grant and allowed product modality. Automation can discover candidates and prepare invitations/requests, but cannot silently approve a partner, fabricate terms, or grant access without the required Owner/partner approval.

Once authorization exists, an idempotent server operation creates or reuses one referral identity for the partner + product + approved modality. The product remains one record. Revocation disables future use while preserving historical attribution and audit evidence.

The product appears automatically in a partner's storefront only while all required eligibility conditions remain true. The partner must not be able to supply their own product ID, modality, commission percentage, or checkout destination as trusted values.

## 4. Individualized pre-checkout experience

V1 is not a conventional e-commerce checkout. RUBI does not collect or process payment. Each commercial purchase journey is:

**one product → one RUBI pre-checkout → one external Kairos checkout handoff.**

No multi-product payment cart or combined order is promised. Replace the cart experience with a high-quality single-product pre-checkout. If customers need to save multiple products, provide a clearly named wishlist/saved list; it is not a cart and cannot submit a combined purchase.

The pre-checkout is assembled from one canonical product offer plus an authorized partner presentation profile. It can include:
- product title, images/media, clear benefits and intended audience;
- verified price, offer conditions, included items and limitations;
- real demonstrations, product specifications and useful comparisons;
- authentic testimonials/social proof with provenance and permission;
- FAQs, delivery/access details, support and applicable refund/guarantee terms;
- transparent CTA and clear notice that payment continues on the external provider;
- partner identity, approved biography, channel/campaign context and partner-specific introduction;
- optional login/signup prompt, dismissible and non-disruptive, preserving attribution.

### Partner customization without content fragmentation

Each approved partner can personalize the presentation within Owner-defined limits:
- select among approved page layouts/sections and reorder allowed blocks;
- write their own introduction, explanation, tutorial or contextual message;
- select approved media/assets and campaign parameters;
- choose from approved CTA labels and approved page variants;
- use the partner's authorized identity/branding elements.

The partner cannot change canonical product facts, price, checkout destination, refund/guarantee terms, legal claims, commission, or product availability. They cannot publish invented reviews, fabricated user counts, fake scarcity, misleading countdowns, unsupported earnings claims or unapproved guarantees. The Owner can lock mandatory blocks, preview the partner version, moderate changes, revoke a variant and compare performance.

The rendering system should use reusable templates and structured content blocks, not a separate hard-coded page per partner. The default page is automatically generated from the product data; partner-specific variants are small configuration records linked to the existing grant/referral identity. Avoid storing duplicate product descriptions or checkout URLs in each partner profile.

### Ethical conversion optimization

Support real conversion improvements:
- message/creative variants and controlled A/B tests;
- audience-appropriate explanations and educational content;
- clear benefits, objections handling, FAQs and transparent pricing;
- real testimonials, verified proof and product demonstrations;
- truthful stock/offer deadlines only when sourced from the product/provider;
- clear CTA hierarchy, mobile performance, accessibility and fast loading;
- funnel analytics by product, partner, modality, campaign and variant.

No dark patterns, false scarcity, fabricated proof, hidden fees or coercive signup. Marketing copy is a presentation layer, never a source of commercial truth.

## 5. Login, signup and persistent customer attribution

A visitor may inspect the pre-checkout without creating an account. A discreet, dismissible signup/login prompt can offer Google/email only where the existing auth configuration supports it. Do not block the offer behind signup unless the Owner explicitly defines a lawful product requirement.

Capture the referral identity server-side on entry and preserve it through signup/login and OAuth return. After authentication, bind acquisition through the existing audited workflow if it is present and verified. Do not create a second acquisition table or bind a customer based solely on a browser-supplied user ID.

Keep first-touch attribution immutable for its existing 90-day window. A later click from another partner must not overwrite the original acquisition. Signup/acquisition is not an order, sale, or commission event.

When the customer later returns directly to the general RUBI store, the server may resolve the first-touch partner for a new single-product pre-checkout only if that partner remains approved and eligible for that exact product and modality, with an active agreement, grant and referral identity. If the original partner is no longer eligible or the attribution window expired, do not transfer the customer silently to another partner.

The pre-checkout intent snapshots the resolved product, partner, modality, referral identity, campaign and price version before redirect. The snapshot is attribution/audit evidence, not a payment or financial ledger.

## 6. External provider and sale truth

Kairos is the financial checkout provider. RUBI controls the presentation, referral identity, outbound handoff and internal analytics, not the customer's funds.

- Validate the active product, price snapshot, provider host, referral eligibility and partner attribution server-side immediately before redirect.
- Use provider-specific partner reference fields, UTM values, reports, APIs or webhooks only after their official behavior is documented and tested. Do not assume Kairos exposes a webhook, API, split payment, bundle checkout or attribution parameter.
- A click, page view, signup, pre-checkout, redirect or provider return is not proof of payment.
- Confirmed sales must come from official verified provider evidence or the existing audited Owner documentary reconciliation process.
- Reuse the existing confirmed-sale and agreement-based commission calculation path. Never calculate a payable commission from a frontend percentage or create another financial ledger.
- Until provider evidence is available, label metrics honestly as visits, leads, pre-checkouts and redirects; do not label them as sales.

A cross-sell/order-bump may be shown as a separate offer. It opens a separate single-product checkout unless Kairos officially documents a bundled flow and that exact flow passes end-to-end tests.

## 7. Partner programs, learning and universal growth paths

The growth experience is available to every approved partner modality, not only affiliates. Use one shared goals/missions/learning/progress engine with modality-specific program definitions and eligibility rules. The partner's primary modality (for example, Influencer, Expert or Affiliate) determines the default workspace, available tools, recommended learning, metrics, mission catalog and growth path. A partner approved for multiple modalities may switch between those workspaces or use a combined view, while retaining one partner identity and one canonical record set. The label is a capability/program profile, not a duplicate account.

Examples of distinct modality workspaces and options:
- Affiliate: education, ethical promotion, link quality, qualified reach, product-specific campaigns, confirmed sales, retention, referral-link performance and eligible team-development tools.
- Influencer: media kit, channel/profile links, audience fit, content calendar, approved brand collaborations, creative submissions, campaign deliverables, engagement quality, reach and attributed outcomes.
- Micro / nano creator: accessible campaign missions, niche/community engagement, short-form content tasks, product demonstrations, consistency and qualified traffic; goals scale to the agreed audience and campaign.
- Expert / infoproducer: expertise profile, authority content, lessons/classes, webinars or live sessions where approved, product education, launch planning, lead qualification, curriculum assets and qualified conversions.
- Financing or other approved partnership modes: only goals, controls and measures explicitly defined by their agreement; never assume they earn a sales commission.

Each partner sees a personal growth path based on their approved modalities, products in their storefront, agreements, capabilities and completed milestones. The partner can edit their personal execution checklist (add tasks, set personal due dates, reorder, note progress and attach permitted evidence) while the platform keeps official requirements and verification rules locked. Goals may include onboarding, learning modules, content tasks, campaign participation, qualified leads, customer activation, confirmed sales, quality and retention. The system recommends the next attainable action and updates official progress only from verified events or authorized review.

A shared relationship/tree visualization can show mentorship, referrals, team development or organizational progression for all partner types where the program allows it. It must not imply multi-level commissions or financial entitlement. Affiliate genealogy and commission rules remain distinct from non-affiliate partner relationships. Any reward/commission is governed by the existing registered agreement and confirmed-sale path; no duplicate payout or genealogy ledger.

## 8. Administrative control, full auditability and partner dashboards

The Owner/Shadow Master receives the broadest operational audit view across the commercial ecosystem, with searchable and filterable history by product, partner, modality, campaign, pre-checkout version, customer-acquisition event, referral link, provider redirect, reconciliation, agreement, mission and goal. The audit view must show who performed an action, what changed, when it changed, the before/after values where appropriate, the source event, approval/revocation reason, evidence reference and correlation ID. Sensitive customer data is masked by default and exposed only where authorized and necessary. Audit records are append-only; corrections are new auditable events, never silent edits. Admin dashboards must distinguish verified facts, partner-submitted claims, calculated metrics and unresolved provider evidence.

The Owner's commercial administration should provide one control plane for:
- product activation and official provider checkout validation;
- accepted partner modalities and approval/grant status;
- agreement terms and effective dates;
- pre-checkout templates, locked blocks, partner-editable blocks and moderation;
- partner page preview, publish/revoke and version history;
- campaigns, attribution parameters and approved creative assets;
- missions, learning paths, goals, milestones and eligibility by modality;
- product/partner/campaign/variant funnel performance;
- reconciliation of provider evidence and confirmed sales;
- audit trail and role-based visibility.

Partner dashboards show only their own authorized data: product storefront, individual links, pre-checkout customization controls, customers/acquisitions permitted by policy, visits, leads, redirects, confirmed sales, agreement-derived commission snapshots, learning, missions, goals, progress and eligible growth-tree view. Each partner also receives a personal, editable checklist for their own execution: they can add personal action items, reorder priorities, mark progress and attach permitted evidence/links. The platform's mandatory compliance, product, campaign and learning requirements remain controlled by the Owner and cannot be removed or marked complete without the required evidence. Personal checklist items are not treated as verified platform achievements or commission conditions unless an explicit approved program rule says so.

Admin and partner dashboards must read from the same canonical data and event sources with role-based projections. Do not maintain duplicate dashboard counters or separate partner-side sales totals. Derived analytics can be materialized only as rebuildable projections, never as an independent financial truth.

## 9. Reuse existing data and workflows

The current production catalog has shown these existing structures:
- `commercial_profiles` for partner identity/type/approval;
- `hub_partner_agreements` for terms;
- `hub_partner_product_grants` for product authorization;
- `hub_partner_referral_links` for referral identity;
- `hub_partner_referral_visits` for visit evidence;
- `hub_partner_confirmed_sales` for confirmed-sale evidence and existing commission snapshots.

Reuse their audited workflows. The repository contains first-touch acquisition migrations/functions, but the corresponding table was absent from the latest production catalog query; reconcile that discrepancy before relying on it. The existing grant/link schema also needs a verified review to determine the smallest safe way to express product-allowed modalities. Do not assume the missing piece before inspecting all migrations and live catalog.

## 10. Security, rollout and reversibility

- All eligibility, referral resolution, acquisition binding, pre-checkout intent creation, provider redirect and sale reconciliation run server-side.
- Derive customer identity from trusted Supabase Auth context. Never trust browser-provided customer/partner IDs, mode, grant, price, commission or checkout URL.
- Preserve RLS, service-role-only operations and Owner-authorized audit boundaries. Shadow Master remains the single Owner.
- Feature flags stay disabled by default until complete same-HEAD validation.
- No production writes or migration execution as part of this design work.
- Schema changes must be additive, PostgreSQL 17.6 disposable-tested, reconciled against the real production catalog and reviewed for RLS/grants/constraints.
- Rollback is feature-flag off plus forward repair. Do not DROP or erase historical attribution/evidence.

## 11. Acceptance tests

1. A product exists once and appears in every eligible partner storefront without product duplication.
2. Product modality rules exclude ineligible partner types.
3. Pending/rejected partners, inactive agreements, revoked grants, inactive products and unverified checkout destinations cannot publish or redirect.
4. Repeated eligibility/link/pre-checkout creation is idempotent.
5. Partner A's visitor signs up through A's link; attribution survives Google/email auth return where configured.
6. Later direct store purchase can attribute to A only when first-touch remains valid and A is eligible for that exact product.
7. Partner B's later click cannot overwrite A's first-touch attribution.
8. One pre-checkout intent contains exactly one product and one provider redirect; no multi-product cart submission exists.
9. Partner page customization cannot mutate canonical product facts, price, checkout destination, terms or unsupported marketing claims.
10. Owner can lock, preview, approve, revoke and audit partner presentation variants.
11. Owner has a global append-only audit timeline with actor, timestamp, before/after, evidence and correlation ID; partners cannot see another partner's private data.
12. Partners can edit personal checklists, but cannot remove mandatory compliance/program requirements or self-verify official achievements.
13. Influencer, Expert, Affiliate and other modality workspaces expose distinct relevant tools, missions and metrics while sharing one identity and canonical data.
14. Signup, visit, pre-checkout and redirect never create confirmed sale or commission.
15. Confirmed sale uses verified provider/Owner evidence and the existing agreement calculation path.
16. Every partner modality can receive a relevant learning/goals path; only eligible programs expose relevant tree/relationship features.
17. Growth-tree visualization does not imply unapproved multi-level financial compensation.
18. Achadinhos creates no partner attribution or commercial pre-checkout.
19. Admin/partner dashboards derive from the same canonical records with correct row-level visibility.
20. Consumer, partner, merchant/logistics and Shadow Master E2E permissions remain correct.
21. All required gates pass on the same final HEAD; production remains untouched.

## 12. Current blockers — not to be papered over

- PR #442 currently contains cart/order schema and is not the approved release architecture until refactored to a single-product pre-checkout intent.
- PR #443 currently contains cart mutation/order operations and must be refactored before merge.
- First-touch acquisition schema discrepancy must be reconciled with production before the login-to-acquisition flow depends on it.
- Product-allowed modality configuration must be designed only after full existing schema/migration review.
- Kairos attribution and payment-confirmation capabilities remain unverified. Do not claim automatic sale attribution until official evidence is tested.
- This document is a design/contract artifact; it does not mean the UI, pre-checkout engine, growth programs or end-to-end integrations are already implemented.


---

# Sprint 383 — authoritative architecture amendment: administration, orders, sales and reconciliation

**This section supersedes any earlier statement in this document that conflicts with the Sprint 383 decisions below.** It is an architecture contract, not proof that every screen, importer, provider integration or workflow is already implemented.

## A. Two distinct dashboard authority levels

RUBI has one global administration plane and scoped partner workspaces. They are not two versions of the same financial dashboard.

### A1. Shadow Master / RUBI Eagles Administration — global control plane

Only the single authorized Shadow Master account can access this scope. It is the operational, commercial, financial and governance control center for the whole application. It includes:

- **Global overview:** application health and activity, active/pending/suspended partners, approved products, campaigns, referral links, visits, pre-checkouts, declared orders, reconciled orders, confirmed sales, cancellations/refunds, commissions and payout state.
- **Partner administration:** applications, identity/profile, approved modalities, onboarding, product grants, agreement terms and revisions, link/campaign status, performance, compliance, holds, suspension/revocation and complete history.
- **Products and offers:** canonical `hub_products` governance, suppliers, price/terms/checkout validation, publication, partner eligibility, pre-checkout templates and partner presentation approvals. Keep `hub_products` distinct from `products`.
- **Financial administration:** global order register, provider-reported gross amounts, confirmed paid sales, refunds/cancellations, fees, shipping, net revenue only where all required deductions are known, commission liabilities and payout records. Every total drills down to its source records and evidence.
- **Tracking and intelligence:** partner code, referral identity, UTM source/medium/campaign/content/term, landing/pre-checkout events, outbound attempts, return declarations, attribution decisions and channel/product/campaign performance.
- **Reconciliation center:** report upload, import preview, schema/column mapping, validation errors, duplicate detection, match suggestions, ambiguous-case queue, approval/rejection, import history and audit evidence.
- **Governance and security:** append-only audit, role and access review, feature flags, privacy/retention controls, export controls and exception monitoring.

The global administration may see all partner and order records required for operation. Customer PII is masked by default and revealed only to the Shadow Master where strictly necessary for support, reconciliation or a lawful operational purpose. Partner views never inherit this global permission.

### A2. Partner workspace — strictly self-scoped

A partner sees only their own approved profile, modalities, active product grants, storefront/pre-checkout, referral links, campaigns, visits, attributed declarations, reconciled orders, confirmed sales and agreement-derived commission/payout information. They can manage permitted content and campaign settings, submit evidence and see their own growth/learning/missions.

Partners cannot:
- view another partner, another partner's customer/order data, global turnover, supplier costs, global commissions or internal audit notes;
- approve themselves, alter agreements/commission percentages, change official product facts/prices/terms/checkout URLs, or mark a sale paid;
- import provider reports, finalize reconciliation, edit financial source records or override payment/refund statuses.

The partner financial dashboard is a projection of their own eligible records, not an independent ledger. Admin and partner dashboards must use the same canonical source records and calculations with different server-enforced scopes.

### A3. Consumer workspace

The consumer can access their own order declarations and any securely matched provider orders in **Meus pedidos**. They see only information belonging to their authenticated account or a securely linked session. No partner access to customer PII is implied by attribution.

## B. Purchase-return and consumer declaration lifecycle

After the consumer leaves the RUBI pre-checkout for Kairos, the return experience may show a small, dismissible, frequency-controlled prompt:

> Você realizou sua compra? Confirme para acompanhar seu pedido.

Actions:
- **Sim, quero acompanhar minha compra:** create a consumer-submitted purchase declaration linked to the existing pre-checkout/visit/session, product, referral identity, partner code and campaign/UTM snapshot.
- **Ainda não comprei:** dismiss without creating a purchase declaration.

The prompt is optional, never coercive, does not block browsing and does not claim that returning to RUBI proves payment. The consumer can also create/access declarations from **Meus pedidos**. Provide clear instructions before redirect that they can return to the same RUBI link or open Meus pedidos.

The declaration is a claim/intent record, not a paid order, confirmed sale, commission event or fulfillment status. Its initial state must be equivalent to `declared / awaiting_reconciliation`. The UI must say **Declaração recebida — aguardando confirmação financeira**. It must not show “pagamento confirmado”, “pedido em preparação”, “enviado” or “entregue” without matching source evidence.

A declaration preserves correlation to the original journey and partner attribution, but the consumer cannot set trusted partner IDs, payment state, amount, commission or provider status from the browser. If the consumer enters an external order reference, store it as an unverified reference until reconciliation. Avoid collecting CPF, payment credentials or unnecessary PII.

## C. RUBI Orders, Sales, Intelligence and Reconciliation — one connected architecture

These are product areas/modules over canonical records, not four duplicate databases:

1. **RUBI Orders:** consumer purchase declarations, provider order references, customer-visible timeline and Meus pedidos.
2. **RUBI Sales:** global and partner-scoped financial projections over reconciled/confirmed source records.
3. **RUBI Intelligence:** UTM, referral identity, campaign and first-party funnel/behavior observations.
4. **RUBI Reconciliation:** Shadow Master-only provider report import, validation, matching, exceptions, confirmation and audit.

### C1. Reuse the current commerce spine

The current main branch includes migration `supabase/migrations/20261211120000_rubi_commerce_spine.sql`, which creates `rubi_orders`, `rubi_order_items`, `rubi_order_events`, `rubi_carts` and `rubi_cart_items`. These structures must be inspected and extended only where the Sprint 383 lifecycle requires it. Do not recreate them and do not revive a multi-product cart checkout: the approved V1 commercial journey remains one product → one RUBI pre-checkout → one external provider checkout.

The existing order schema's current statuses are intent/redirect states, not payment confirmation. Do not infer that an existing `rubi_orders` row is a Kairos paid order. Before implementation, inspect actual migrations, constraints, RLS, grants, server functions and deployed catalog. The earlier sentence in this document suggesting that `rubi_orders` does not exist is superseded by the current-main migration fact above.

Reuse existing canonical sources:
- `commercial_profiles`, partner agreements, product grants and referral links for partner authorization and identity;
- existing referral visits and `analytics_events` for first-party funnel observations;
- `rubi_orders` / `rubi_order_events` for the existing commerce intent and event spine;
- `hub_partner_confirmed_sales` and the existing audited commission calculation for confirmed partner sales;
- existing audit infrastructure for administrative decisions.

Do not add a parallel partner directory, acquisition ledger, confirmed-sales ledger, commission ledger or payout ledger. Link records through stable internal IDs and provider references where a verified relationship exists. Preserve the existing first-touch 90-day rule; acquisition is not a sale.

### C2. UTM and stable partner identity

RUBI generates an immutable internal partner code/reference for each approved attribution identity and associates it server-side with the existing partner + product + campaign/referral link. The code is a stable identifier, not the partner's display name and not proof of payment.

Where Kairos accepts and retains the UTM parameters, use a documented mapping such as:
- `utm_source`: traffic source/channel;
- `utm_medium`: placement/type;
- `utm_campaign`: product or campaign identifier;
- `utm_content`: RUBI partner code or creative/link variant;
- `utm_term`: optional approved audience/keyword label.

Never place customer PII in UTM values. Preserve incoming values and RUBI's own referral identity through the pre-checkout redirect. Do not assume that a UTM in the Kairos order automatically sends a notification or order record back to RUBI.

A recent manual test confirmed that Kairos displays UTM information on the order/request record. This proves that the tested UTM reached and was visible in Kairos for that test; it does **not** prove an API, webhook, automatic report delivery, payment callback or complete parameter preservation in every path. Treat the provider as externally observed until a supported data-return mechanism is independently tested.

### C3. Kairos report import and reconciliation

Until an official API/webhook or automatic report delivery is documented and tested, the supported operational path is an authorized Shadow Master importing an available Kairos report/export into RUBI. Do not claim that Kairos currently has a tested CSV/XLSX export format or automatic email delivery until the actual file/workflow is inspected.

The importer must:
1. accept only explicitly supported file formats and validated size/content;
2. show a preview and require column/status mapping before commit;
3. retain import batch metadata, source filename, content hash, actor, timestamp and audit reference;
4. normalize provider order IDs, UTM values, product identifiers, amounts, currency, timestamps and provider status without discarding original values;
5. deduplicate and upsert idempotently so reimporting the same report cannot create duplicate orders or sales;
6. match using external order ID first, then verified partner code/UTM, product and other reliable fields;
7. route ambiguous or conflicting matches to manual review;
8. map only provider-reported payment/cancel/refund/fulfillment states; never treat every row as paid;
9. create/update the canonical order/event and existing confirmed-sale path atomically where the schema supports it, with an audit event;
10. keep unmatched, rejected and corrected rows traceable without silently overwriting evidence.

UTM identifies the traffic/partner attribution carried by a provider order. UTM alone does not prove payment. A paid sale requires provider evidence with a paid/settled status or the existing authorized documentary verification path. A consumer declaration, return URL, screenshot or click is not automatically a confirmed sale.

## D. Status model and truth boundaries

Keep separate lifecycle dimensions where needed; do not force every operational state into one ambiguous status.

- **Consumer declaration:** not declared → declared / awaiting reconciliation → matched to provider order → closed/linked.
- **Financial state:** unknown → pending payment → paid/settled → cancelled/failed/refunded/partially refunded, only as supported by provider evidence.
- **Fulfillment state:** unknown → preparing → shipped/in transit → delivered, only when the provider/supplier report explicitly contains those states.
- **Reconciliation state:** unmatched → suggested match → confirmed match / rejected / manual review.

A return to RUBI, consumer click, partner assertion or outbound redirect cannot advance financial state. “In transit” and “delivered” cannot be inferred from paid status. Preserve original provider status and the mapping/version used.

## E. Financial metrics — global versus partner calculations

All financial cards must expose their definition, time window, currency and drill-down.

- **Confirmed gross revenue / faturamento confirmado:** sum only of reconciled provider orders in a verified paid/settled state, with explicit treatment of partial refunds.
- **Confirmed sales:** count of distinct valid paid orders after duplicate/cancellation/refund rules; declarations are excluded.
- **Unique buyers:** distinct securely resolved customer identities within the selected period; do not equate anonymous sessions or order count with people.
- **Average ticket:** confirmed gross amount divided by confirmed valid paid orders, with documented refund treatment.
- **Net revenue:** only when the required fees, discounts, refunds and other deductions are present and reconciled. Otherwise show “not available / incomplete source data”, not an invented estimate.
- **Shipping:** show the provider-reported shipping amount separately from product revenue; do not infer margin/profit.
- **Awaiting reconciliation:** count and value of declarations/provider orders not yet confirmed, shown separately and never included in confirmed revenue or commission payable.
- **Partner commission:** derived only from the existing agreement revision and confirmed eligible sale path. Pending/held/paid states remain distinct.

The Shadow Master sees global totals and cross-partner/product/provider breakdowns. A partner sees only their own eligible attributable orders, confirmed sales and agreement-derived commission. A partner must never see the global total or another partner's contribution.

## F. Security and audit requirements

- RLS and server-side authorization must enforce Shadow Master global scope, partner self-scope and consumer own-order scope.
- Do not authorize based on user-editable metadata or browser-supplied IDs.
- The consumer declaration endpoint must be rate-limited, idempotent and bound to a valid journey/session/order context; duplicate taps must not create duplicate declarations.
- Provider import and financial confirmation are Shadow Master-only server operations; no partner or consumer can set paid/refunded/commission status.
- Mask customer PII in partner and general analytics views. Keep sensitive fields out of UTM, logs and partner-visible audit metadata.
- Append every import, match, rejection, manual override, payment-state change, refund and correction to an auditable history with actor, time, source, reason and correlation ID.
- No production migration or production data write is authorized by this architecture amendment.

## G. Delivery sequence and acceptance gates

1. Reconcile current-main commerce spine, referral/analytics sources, confirmed-sale ledger, commission calculation, audit system, RLS and grants. Produce a source-to-screen map before coding.
2. Implement the optional consumer declaration and secure Meus pedidos projection on existing order/event structures. Test idempotency, unauthenticated/anonymous continuity where supported, auth ownership and return prompt frequency controls.
3. Implement the Shadow Master report-import preview/validation and idempotent reconciliation workflow for the first actually available Kairos export format.
4. Add status mapping, manual exception review, immutable import history and atomic audit/confirmed-sale integration.
5. Build global administration dashboards and partner self-scoped dashboards as separate server-authorized projections over the same canonical records.
6. Add consumer timeline and only display provider-supported fulfillment states.
7. Run RLS/IDOR tests for all three scopes, cross-partner isolation, declaration forgery tests, duplicate/reimport tests, refund/reversal tests, financial metric tests, TypeScript, lint, build, E2E and all required same-HEAD CI gates.
8. Keep feature flags off until the complete acceptance suite passes. No claims of automatic Kairos integration until the external mechanism is documented and verified.

**Release rule:** architecture documentation, UI counters, a consumer declaration, UTM visibility or a successful test fixture do not establish a real paid sale. Only reconciled provider evidence or the existing authorized documentary verification path can update confirmed sales and commission calculations.
