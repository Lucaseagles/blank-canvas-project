# Sprint 389 — RUBI Eagles ecosystem inventory reconciliation

Date: 2026-12-16  
Base: `main` after PR #453 merge (`039ec0c7832ed59e677835fd94c388764d084dd3`)  
Purpose: refresh the domain inventory with current code-level evidence and distinguish implemented foundations from missing end-to-end connections.  
This is not a production certification or V1 score update.

## 1. Evidence rules

- **Integrated in main** means code/documentation is present in the inspected main branch.
- **Tested** means a named test/workflow passed on the exact referenced HEAD; do not infer other gates.
- **Partially connected** means some layers exist but the full user journey/state machine is not proven.
- **External / final homologation** means real provider credentials, products, media, human operation, hosted domain or provider evidence are required.
- A document, Draft PR, UI component, migration file or synthetic fixture does not by itself prove production operation.
- No production migration, data write, storage bucket creation, provider API or payment confirmation was performed by this inventory.

## 2. Current release and workstream snapshot

| Workstream | Current evidence | Status / next gate |
|---|---|---|
| Consumer visual foundation | PR #453 integrated; feed entry paths for official Store, videos and creator program retained | Integrated in main; visual regression/human device review remains |
| Consumer purchase follow-up | PR #452 Draft; reads own `purchase_declaration_submitted` events and labels them awaiting external reconciliation | Two observed workflows passed (authenticated four-profile E2E and Sprint 33 QA); Hub V1 gate not observed in that query; branch is 1 commit behind main; rebase and same-HEAD full gates required |
| Video catalog identity | PR #455 Draft documents mismatch: partner grants reference `hub_products`, video associations reference `products` | Architectural blocker documented; no unsafe selector |
| Referral network | PR #456 Draft maps consumer→consumer, partner→customer, partner→partner, consumer→partner journeys | Consumer referral and partner acquisition exist; recruitment attribution not proven |
| Referral callback integrity | PR #457 Draft documents callback inconsistency and database idempotency/uniqueness gap | Code/migration audit only; full migration and production schema reconciliation required |
| Ecosystem inventory | This document | Domain-level reconciliation; not V1 score ledger |

## 3. Domain-by-domain current view

### 3.1 Consumer discovery and shopping

**Existing in main**
- Feed, search, product/category discovery, product detail, favorites, history, coupons, price alerts and onboarding.
- Preference storage for categories and marketplaces.
- User interest signals and category-based product ranking.
- Product video route `/videos`, stories, and product-linked content foundations.
- Profile tabs: Minha Loja, Visão Geral, XP, Preferências, Sinais and Rede.
- Referral code/link, referral tiers and leaderboard components.
- Consumer purchase declaration follow-up is proposed in PR #452, not yet merged.

**Gaps / connections**
- The profile is still visually dashboard-like: uppercase-heavy labels, oversized cards, internal account ID displayed and dense navigation. Redesign incrementally under Premium 1, preserve existing capabilities and remove raw ID exposure from consumer-facing UI.
- Preferences should expose clear controls for interests, channels, notification categories, privacy and recommendation consent. Verify that every control changes the actual ranking/notification behavior.
- Ranking of product feed must remain distinct from video-feed ranking.
- Confirm that every product/offer CTA resolves to the correct product source and official destination.
- Consumer purchase follow-up must show useful product identity (name/image/reference) without exposing opaque IDs; current event metadata contains product identity, but the profile list currently renders origin/date/status only.
- Real repurchase, cohorts, LTV and paid conversion remain blocked on verified paid-order and settlement evidence.

### 3.2 Video commerce and creator content

**Existing in main**
- `/videos` vertical feed, video playback adapters, interactions and associated-product relationships.
- `videos`, `video_products`, `bridge_videos`, `rubi_product_stories` domains.
- Admin native upload and external bridge management; partner Creator Studio native/external submissions and Owner review code.
- Creator directory and partner public storefront foundations.

**Gaps / connections**
- Video association identity currently resolves marketplace `products`; partner product grants resolve HUB `hub_products`. Preserve this boundary. PR #455 documents a typed catalog identity decision.
- Partner submission approval currently produces a draft without product association; Creator Studio does not select a granted product.
- Video ranking is not proven to be personalized; chronological ordering and interaction events do not equal a recommendation model.
- Platform link/embed support is not official TikTok Shop, Shopee, SHEIN, Kwai or Mercado Livre commerce/API integration.
- Previous read-only production inspection found zero records in video tables, no `videos` Storage bucket and no `rubi_partner_creator_submissions` table. Recheck before any deployment; no production mutation was performed.
- Rights, moderation, source disclosure, takedown, retention, transcoding, signed playback, upload limits and real-device playback require full review and final media homologation.

### 3.3 Consumer referral and growth network

**Existing in main**
- `referrals` and `referral_events`, consumer referral code, link, registered/activated counters, tiers and leaderboard.
- Password login calls `processReferral`.
- Registration and Google OAuth preserve `ref` and `campaign_id` through URLs.
- Partner-to-customer referral links and `hub_partner_customer_acquisitions`, product/grant validation, first-touch 90-day binding, aggregate partner statistics.
- Partner onboarding supports affiliate, nano/micro creator, influencer and expert types.
- Public creator directory and Owner-controlled approval model.

**Gaps / connections**
- Auth callback initial-session effect does not consistently consume consumer `ref` + `campaign_id`; password login path is not equivalent to OAuth/email-confirmation return. PR #457 records the issue.
- Inspected referral migration has a normal invited-user index, not a demonstrated unique constraint. Full migration-chain/production reconciliation is needed before deploying a uniqueness change.
- `processReferral` relies on duplicate insert errors; make idempotency and first-touch behavior database-enforced after legacy duplicate review.
- Partner-to-partner recruitment tracking, source-preserving application flow, approved team membership, mentor relationship and any reward policy are not proven as an end-to-end system. PR #456 defines boundaries.
- Do not conflate consumer invitation, customer acquisition, partner recruitment, partner approval, sale, commission or payout.
- Preserve partner customer first-touch 90 days.

### 3.4 RUBI Store, products and suppliers

**Existing in main**
- HUB product/supplier catalog, product eligibility, pricing, images, checkout destination validation, Store and product detail routes.
- Pre-checkout validates active product/supplier, positive price, approved HTTPS destination and partner/grant eligibility.
- Store content, editorial pages, stories, campaigns and product associations.

**Gaps / connections**
- Real supplier data, price freshness, inventory, fulfillment, shipping, returns and supplier service-level agreements need source-backed operational connections.
- Product image/video ingestion needs device upload, review, licensing and central media governance to be reconciled against existing Storage buckets and policies.
- Avoid assuming that marketplace `products` and HUB `hub_products` are interchangeable.
- Checkout remains external; no Kairos/Kaiross API/webhook or payment gateway is assumed.
- Provider round-trip, actual paid evidence, refund and settlement remain external/final gates.

### 3.5 Partner portal and partnerships

**Existing in main**
- Approved commercial profile, product grants, partner referral links, visits, customer acquisition card, campaigns, creative kits, licensed creative library, Creator Studio, Academy, storefront manager, finance summary and partner public pages.
- Partner portal currently says team creation/management remains Shadow Master-controlled.

**Gaps / connections**
- Differentiate the partner experiences by affiliate, nano/micro creator, influencer and expert without splitting them into unrelated apps.
- Campaign eligibility must be product/grant/agreement-specific, with brief, deliverables, rights, dates, destination, tracking and approved creative.
- Partner video product selection waits for typed catalog association.
- Team/recruitment tools require a separate approved policy and attribution model; never grant privileges or commission from a signup.
- Commission and payout must depend on agreement and confirmed eligible sale, not clicks, visits, declarations or customer acquisition.

### 3.6 Merchant, wholesale and supplier operations

**Existing in main / historical inventory**
- Merchant onboarding, wholesale catalog, tiered pricing, quote requests/responses, restock follow-up and business components are present in the repository and prior inventory.

**Gaps / connections**
- Revalidate current main routes, service functions, RLS, supplier responses and status transitions before declaring complete.
- Complete merchant catalog eligibility, quote comparison, quote acceptance, B2B order snapshots, stock reservation, shipping/freight, delivery, cancellation and returns.
- Do not reuse consumer checkout or partner commission flows as B2B order state.
- Real supplier, logistics and payment integrations require official credentials and operational tests.

### 3.7 Offer Engine, campaigns and creative distribution

**Existing in main / historical inventory**
- Offer playbooks, complementary offers, cross-sell/down-sell, movement/creative variants, approval, publishing/revocation, versioning and experiment foundations.

**Gaps / connections**
- Prove offer eligibility and availability at the exact time of impression/click/checkout.
- Preserve versioned creative, rights, audience, channel, destination and campaign attribution.
- Distribution planned/queued is not platform publication or reach; provider receipts/metrics require official channel integration.
- Order bump and post-purchase upsell cannot be called paid until the external checkout confirms the additional charge and it is reconciled.

### 3.8 Commerce, payment evidence and finance

**Existing in main**
- Pre-checkout and outbound journey observability.
- Server-recorded checkout intent RPC and authenticated consumer self-declaration RPC in migration source.
- Partner confirmed-sale reconciliation pattern and audited Owner action.
- Finance control center documentation and separation of behavior, order, evidence and settlement.

**Gaps / connections**
- PRs #442/#443 cart-centric design are closed/unmerged; later decision superseded generic cart-first V1 with one HUB product → pre-checkout → external checkout.
- PR #452 is the consumer declaration status UI; it is not a paid-order UI.
- No provider-specific importer until official docs and anonymized real provider sample exist.
- Payment evidence flag must fail closed. No redirect, return URL, customer declaration or synthetic fixture can confirm payment.
- Reconcile provider evidence to exact order/product/amount/currency and audit every Owner decision.
- Separate gross order value, external commission, settlement, RUBI cash receipt, fees, partner commission, payout, refund and chargeback.
- No automatic payout until real evidence and versioned agreement rules exist.

### 3.9 Shadow Master / global control

**Existing in main / prior audits**
- One private Shadow Master with server-side authorization, catalog, partner/merchant review, campaigns, creative/media, admin dashboards, finance and audit foundations.

**Gaps / connections**
- Maintain one Shadow Master; do not introduce additional Master roles.
- Continue inventorying every privileged mutation against server function, RPC, RLS/grants, audit event, transaction, idempotency and rollback test.
- Provide global operational views that drill into source records and evidence while preserving partner/customer privacy.
- Media library, layout customization, campaign preview/publish/rollback and profile-specific permissions need end-to-end review.

### 3.10 Infrastructure, security, automation and scale

**Existing in main / prior audits**
- Supabase/Postgres migrations, RLS, server functions, CI workflows, local isolated QA, E2E four profiles, integration/automation foundations and feature flags.

**Gaps / connections**
- Reconcile repository migration history with production before deployment. CI/local PostgreSQL success does not prove production migrations applied.
- Add/verify queue retries, idempotency, dead-letter handling, rate limits, observability, alerting, backups/restore, storage lifecycle, CDN/transcoding and load budgets as the actual workloads require.
- Test accessibility, performance, mobile playback, layout customization, upload and operational workflows on real devices and hosted environments.
- Integrations require official docs, authorized credentials, signatures, retries, audit and test evidence.
- Scale readiness must be measured; architecture presence is not proof of capacity.

## 4. Premium 1 — transversal experience standard

Apply to all profiles and modules without reordering functional sprints:

- Clean, light, elegant, mobile-first layout; product/content is the visual focus.
- Clear hierarchy, compact labels, restrained icons and consistent spacing.
- Avoid decorative illustration overload, excessive badges, uppercase-heavy text, heavy blur, large gradients, persistent animation and unnecessary panels.
- Microinteractions only on explicit click/selection/state changes; no continuous motion or layout shift.
- Existing tabs and capabilities remain. Simplify presentation, do not silently remove functionality.
- Each tab may have a small contextual cover/illustration where it helps orientation; otherwise use a refined neutral state.
- User may customize allowed spaces; partner/merchant customize only their own permitted storefront regions; Shadow Master controls global layout and publishing.
- Upload/asset manager must reuse existing media/storage infrastructure after policy audit; support multiple files, preview, primary selection, ordering, crop/presentation, rights and rollback.
- All user-visible metrics must distinguish observed, estimated and confirmed values.

## 5. Release and score policy

- Historical V1 baseline in the 2026-12-02 inventory is 39/48 (81.3%), but the per-criterion ledger is explicitly unreconciled. This document does not update the score.
- Do not assign points for documentation-only PRs, code without required gates, synthetic data, stale CI or an external flow not yet homologated.
- PR #453 visual foundation is integrated; PR #452, #455, #456 and #457 remain separate open Draft workstreams as observed in this audit.
- Re-fetch every PR and same-HEAD gate before merge; never assume status from an earlier snapshot.
- Real product catalog, real media, external credentials, provider reports, hosted domains and human/operational verification remain final homologation items.

## 6. Ordered closure plan

1. Rebase and finish PR #452 consumer purchase follow-up; run all mandatory gates on one HEAD.
2. Reconcile referral migrations and implement callback/idempotency safely (#457).
3. Resolve typed catalog association before Creator Studio product selector (#455).
4. Complete distinct referral journeys and recruitment policy (#456).
5. Premium 1 consumer profile, preferences and discovery controls.
6. Video moderation, rights, upload/storage, product association and ranking.
7. Partner campaign lifecycle, creator teams, partner analytics and approved commercial agreements.
8. Merchant/supplier B2B order, logistics and returns.
9. External provider evidence importer only with official provider materials.
10. Shadow Master global operating console, media/layout governance and audit.
11. Performance, security, accessibility, load and resilience gates.
12. Final homologation with real catalog, creators, merchants, providers and devices.

This plan is ordered by dependency and safety, not a declaration that all items are already implemented.
