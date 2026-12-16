# Sprint 392 — Consumer discovery-to-purchase journey audit

Date: 2026-12-16  
Base: current `main` after PR #453.  
Scope: read-only code-path audit and acceptance contract. No runtime change, migration, production write or provider integration.

## Objective

Map the actual consumer journey from discovery to an external offer and back to RUBI, separating marketplace products from HUB Store products, and separating behavioral intent from declarations, provider evidence, paid sales and commission.

## 1. Discovery surfaces verified

### Consumer discovery feed — `/feed`
- Uses `getPersonalizedFeed` and `ProductCard`.
- Includes the minimal consumer hero, official RUBI storefront entry, a direct `/videos` path, creator-program entry, conversion guide and approved movement shelf.
- Product feed currently renders product cards from the marketplace discovery journey. The Store/HUB journey is a distinct entry.
- A product feed result does not prove stock, external checkout, provider order or payment.

### Search — `/search`
- Searches marketplace `products`, using `search_products_fuzzy` with a query fallback.
- Supports category, price and sorting filters, suggestions and authenticated search history.
- Does not prove that HUB Store catalog products are searchable through the same query. Do not merge catalogs merely to create one search box; define explicit source/type and route behavior if unified discovery is desired.
- Search history and SEARCH telemetry are separate data purposes and must be included in Sprint 391 consent governance.

### Marketplace product detail — `/product/$slug`
- Loads `products`, `video_products`, marketplace bridge videos and marketplace reviews.
- Supports favorites, price alerts, outbound affiliate click, video engagement and related products.
- The purchase CTA opens the configured affiliate URL. It is not a RUBI/Kairos order or payment.
- Validate outbound destination and never store raw affiliate query tokens in analytics.

### Video discovery — `/videos`
- Loads published videos and presents vertical sequential playback.
- Records start/completion/favorite interactions through the existing interest handler.
- Chronological feed is present; a personal video ranking is not proven.
- Product association currently follows the legacy video/catalog boundary documented in Sprint 386.

## 2. HUB Store journey verified

### HUB product and pre-checkout
- `RubiPreCheckout` is a distinct path using `hub_products`.
- `getAvailableProduct` revalidates active product, active supplier, positive retail price, verified HTTPS checkout and approved host.
- `getRubiCheckoutReadiness` only returns a direct destination after revalidation.
- Partner checkout intentionally returns `ready: false` until a real provider link/attribution mechanism is independently verified. It must not silently fall back to the direct Store SKU URL.
- The Store pre-checkout has related products, a post-signup invitation and journey observability. The UI must not represent any of these as a paid order.

### Checkout intent and consumer declaration
- Migration `20261215110000_rubi_consumer_purchase_declaration_rpc.sql` defines server-recorded `checkout_intent_recorded` and authenticated `purchase_declaration_submitted`.
- A declaration is tied to the same authenticated user, HUB product, origin and server-generated journey attempt.
- The declaration is idempotent under an advisory transaction lock.
- Status remains `awaiting_external_reconciliation` and `payment_status=unknown`.
- Client cannot mint the server checkout intent through ordinary analytics insert policies.
- This is not a provider webhook, order, payment confirmation or commission record.

### Consumer profile follow-up — PR #452
- PR #452 adds an `Acompanhamento` tab querying the current user's own `purchase_declaration_submitted` events.
- It clearly states that declarations are not confirmed orders or payment proof.
- Current presentation shows date and origin but does not resolve the associated HUB product title/image. A safe follow-up improvement is to resolve `metadata.product_id` against `hub_products` without confusing it with `products`, preserving a fallback for deleted/unavailable products.
- PR #452 and PR #459 both edit `src/routes/profile.tsx`; they must be reconciled/stacked deliberately to avoid losing the purchase tab or the Premium 1 visual changes.

## 3. Catalog boundary

| Journey | Canonical catalog | Product identity |
|---|---|---|
| Marketplace discovery / affiliate | `products` | Marketplace product UUID |
| RUBI Store / supplier checkout | `hub_products` | HUB product UUID |
| Partner grant | `hub_products` | Authorized HUB product UUID |
| Legacy video-product relation | `products` | Marketplace product UUID |

Do not infer equivalence by UUID, title, SKU, price, image or fuzzy matching. A unified consumer experience must carry a typed catalog identity and route to the correct detail/checkout contract.

## 4. What is present vs. what remains

### Present in repository code
- Consumer product discovery and marketplace search.
- Marketplace product details, favorites, price alerts and outbound affiliate links.
- HUB Store catalog and pre-checkout revalidation.
- Partner-specific checkout remains fail-closed pending verified provider attribution.
- Server-side checkout intent and authenticated consumer declaration.
- Purchase declaration follow-up UI in an open Draft PR.
- Video feed and product/video associations with the Sprint 386 catalog boundary identified.
- Minimal consumer discovery feed integrated in main by PR #453.

### Gaps / dependencies
1. Reconcile PR #452 and PR #459 because both change the same profile route.
2. Resolve typed catalog identity across Store/HUB, marketplace search, video feed and partner grants.
3. Provide product context in purchase declarations using the correct HUB catalog and a safe historical fallback.
4. Define whether the consumer should have one unified search surface or explicit marketplace/Store scopes; preserve source clarity.
5. Do not display unavailable or unverified offers as purchasable.
6. Verify all links and external destination validation on real approved products during final homologation.
7. Provider order/payment evidence and partner attribution remain blocked by actual Kairos/Kaiross capabilities and evidence, not by front-end work.
8. Keep analytics/personalization governed by Sprint 391 before expanding tracking or behavioral ranking.
9. Keep cart/order/finance separate from pre-checkout until the canonical commerce spine and payment evidence contract are approved.

## 5. Premium 1 experience requirements

- Consumer home should feel like a single discovery destination, with clean entry points to videos, RUBI Store, creators and marketplace offers.
- Do not mix catalog identity or checkout semantics visually; label source when it affects where the consumer is buying.
- Product content is the focus; avoid excessive tags, badges, text blocks and decorative banners.
- Keep compact mobile-first controls, accessible loading/empty/error states and restrained click-only microinteractions.
- Profile retains all existing tabs and functions while purchase follow-up and privacy settings are presented clearly.
- No UI should imply a purchase was completed merely because the consumer clicked, returned, or declared it.

## 6. Implementation order

1. Reconcile profile PRs #452 and #459 in one reviewed branch/merge sequence.
2. Resolve purchase-declaration product context against `hub_products` and add contract tests.
3. Complete Sprint 386 typed video catalog association design before partner product selector implementation.
4. Decide explicit cross-catalog search UX without merging data models.
5. Audit the HUB Store/partner journey for source, attribution, retry and unavailable-product states.
6. Only after provider evidence is available, implement order/payment/commission progression using the canonical ledger, not analytics.
7. Run all relevant same-HEAD workflows; real products, provider checkout, supplier and platform behavior remain final homologation.

## 7. Acceptance criteria

- [ ] Marketplace and HUB product identities remain distinct throughout search, cards, details, videos and checkout.
- [ ] Marketplace affiliate CTA and HUB Store checkout remain distinct and accurately labeled.
- [ ] Consumer follow-up resolves HUB product context without querying the marketplace catalog by the same UUID.
- [ ] Purchase declaration remains user-owned, correlated, idempotent and explicitly unconfirmed.
- [ ] Partner checkout remains fail-closed without verified attribution.
- [ ] No client event, click, return marker or self-declaration becomes sale/payment evidence.
- [ ] Profile visual and purchase-follow-up changes are reconciled without regression.
- [ ] Consent-governed telemetry follows Sprint 391's approved purpose gates before expanded tracking.
- [ ] No duplicate catalog, order ledger, commission ledger or analytics table is introduced.
- [ ] Build, TypeScript, ESLint, Hub V1 QA, Sprint 33 QA and authenticated four-profile E2E pass on the same HEAD for runtime changes.
- [ ] Production migration, provider connection and real purchase homologation remain separately authorized and evidenced.

## Out of scope

No production writes, migrations, new checkout APIs, payment confirmation, commission, supplier order, stock reservation, or real provider integration.
