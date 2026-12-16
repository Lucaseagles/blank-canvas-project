# Sprint 392 — Organic distribution and campaign attribution closure

Date: 2026-12-16  
Base: `main` after PR #453 integration.  
Scope: code/migration audit of RUBI movement distribution and organic campaign measurement. No external publication, provider integration, migration or production write.

## 1. Verified current foundations

### Movement / offer content
- `rubi_movements` and `rubi_movement_variants` support reviewed movement/creative variants.
- Publication review migration requires review state, confirmed media rights, sufficient creative fields, movement review and HUB product eligibility.
- Movement feed resolves approved publication plans, active `hub_products`, supplier checkout readiness and published revision snapshots.
- Public consumer movement shelf uses explicit `user_preferences.preferred_categories` for relevance; anonymous visitors get editorial fallback.
- Movement targeting comments explicitly avoid behavioral targeting until a separately validated opt-in exists.

### Distribution plans
- `rubi_movement_distribution` records channel, campaign code, status, notes and publication reference.
- Supported channel identifiers include Instagram, TikTok, YouTube, Facebook, Pinterest, WhatsApp and Telegram.
- Statuses are `planned` and `manually_published`; migration comment explicitly says manually_published is a user claim with a reference, not independently verified publishing.
- Owner-only server functions save plans through audited RPC and enforce revision checks.
- The inspected migration states there is no scheduling service, messaging or payment event in this distribution table.
- Public movement feed uses a published page timestamp and revision snapshot; a social-channel plan is not automatically proof of a public RUBI landing page or a post published on a social network.

### Attribution
- Organic product paths carry channel and campaign identifiers.
- Canonical outbound analytics records marketplace/product and destination host, avoiding raw affiliate URL persistence.
- Existing commerce observability docs distinguish impression, click, redirect, checkout, reported order, confirmed sale, settlement and payout.
- Marketplace affiliate catalog and HUB Store catalog remain separate.

## 2. Critical distinctions

1. A creative plan is not a scheduled post.
2. A manually recorded publication reference is a claim, not provider-confirmed publication.
3. A link click is not a product page view, checkout, order or paid sale.
4. A marketplace affiliate report may confirm commission without proving a RUBI Store order or exposing full buyer/order details.
5. RUBI Store movement links must resolve to eligible HUB product and approved checkout; marketplace affiliate links resolve to marketplace product and external destination.
6. A campaign code is not proof that the provider attributed a conversion to the campaign.
7. Social channel management records do not prove social API credentials, post creation, scheduled publication, reach/engagement metrics or sales synchronization.

## 3. Required end-to-end organic campaign lifecycle

1. Owner selects an active product, audience and approved movement.
2. Creative variant passes claims, evidence, media-rights and destination review.
3. Campaign brief records channel, campaign code, content version, objective, audience, CTA, destination and valid dates.
4. Distribution plan is created with an accountable partner/owner, intended date and status.
5. If partner-distributed, the partner must have current product grant, campaign assignment, licensed asset and individual destination link.
6. Publication occurs manually or through a future official integration; the source of publication evidence is explicit.
7. Publication receipt/URL and provider metadata are stored only when actually available; manual claim remains visibly unverified.
8. RUBI landing and outbound click events preserve source/medium/campaign/content/term where supported and consent allows.
9. Analytics report impressions, views, clicks and outbound visits with clear denominators and source.
10. External marketplace/provider conversion is imported only from official report/API evidence and mapped to supported fields.
11. Confirmed sale, commission, settlement, refund and payout are separate states and separate financial amounts.
12. Campaign is paused/expired/revoked; creative license and partner grant are rechecked for future distribution.
13. Historical reporting keeps immutable campaign, creative and attribution-rule versions.

## 4. Missing or unproven capabilities

- No evidence of official social network publishing/scheduling APIs or automatic post receipts.
- No evidence of platform reach/engagement metrics sync.
- No evidence of a provider-specific marketplace conversion report importer in this audit.
- The manually_published state is not independently verified; UI must avoid presenting it as provider-confirmed.
- Need prove source/medium/campaign/content/term consistency from creator link to landing to outbound destination.
- Need distinguish RUBI Store product link, marketplace affiliate link and partner storefront link in event contracts.
- Need a complete dashboard with funnel stages and unknown/unsupported states, not fabricated zeros or attributed sales.
- Need retention, consent, deduplication, replay protection and source-specific privacy review for campaign analytics.
- Need verify if campaign expiry/revocation blocks already issued links or only new distribution; do not assume.
- Need define partner-facing visibility and prevent cross-partner/customer PII exposure.

## 5. Implementation sequence

1. Audit current campaign, movement, distribution, link builder and analytics schemas/functions/RLS as a whole.
2. Define one event contract for organic attribution, reusing existing analytics/UTM fields and no duplicate ledger.
3. Add tests for source preservation through landing/outbound paths and campaign/creative version snapshots.
4. Make manual publication status explicit as "informada manualmente / não verificada"; keep a separate provider-confirmed status only if official integration exists.
5. Connect campaign assignment to existing partner grants, team assignments and asset licenses.
6. Build Owner campaign operations view: planned, manually reported, verified (if source exists), expired, revoked, blocked.
7. Build partner view with own campaign assignments, links, clicks and only verified conversion/commission fields.
8. Add marketplace report import only after official documentation, sample report and field mapping are approved.
9. Add social API publishing only after official API scope, account authorization, app review, token vault and webhook/receipt contract are available.
10. Add same-HEAD CI, contract tests, privacy tests and final real channel homologation.

## 6. Acceptance criteria

- [ ] A campaign has a stable identity and versioned creative/destination/rights.
- [ ] Partner cannot use an unapproved product, expired grant or unlicensed asset.
- [ ] Channel/campaign/content attribution survives the complete supported link path.
- [ ] Manual publication claim is not displayed as independently verified.
- [ ] No fake reach, views, orders, conversion, revenue or commission.
- [ ] Marketplace affiliate conversions require source evidence and deduplication.
- [ ] RUBI Store orders require the existing external checkout evidence/reconciliation process.
- [ ] Refunds/chargebacks reverse eligible commission and campaign outcomes under versioned rules.
- [ ] Consent and privacy rules govern optional campaign analytics.
- [ ] Campaign expiry/revocation and link behavior are explicit and tested.
- [ ] Partner data is scoped to that partner; Owner-only global views remain private.
- [ ] No new duplicate analytics, attribution or financial ledger.
- [ ] No production migration or external publication is part of this audit.

## 7. Out of scope / blockers

- No assumed TikTok, Meta, YouTube, Pinterest, WhatsApp, Telegram or marketplace API.
- No scraping, browser automation or unsupported publishing.
- No external post, reach, sale or commission claims without provider evidence.
- No production writes, migrations, payouts or data cleanup.
