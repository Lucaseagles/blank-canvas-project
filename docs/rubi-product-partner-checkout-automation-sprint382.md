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
