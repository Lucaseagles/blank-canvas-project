# Sprint 381 — admin intelligence trustworthiness and metric semantics

**Base:** `main` immediately after Sprint 380 release and post-merge inventory reconciliation.  
**Branch:** `sprint/381-integration`.  
**Classification:** targeted reliability/Intelligence upgrade + coverage enabler; **no V1 score delta claimed at kickoff**.  
**Primary code-owned gap:** `getAdminMetrics` can turn failed count queries into zero, and the admin intelligence response labels/structures raw outbound-click events as product/marketplace charts while deriving a CTR-like KPI from product views rather than eligible impressions.

## Why this sprint is selected

- Sprint 379 already hardened chronological video completion. Do not rebuild it.
- Sprint 380 already integrated Social Proof opt-out. Do not reopen it.
- `getAdminIntelligenceData` already checks errors in its 13 KPI queries and 4 chart queries; do not misdiagnose it as silently converting those errors to zero.
- `getAdminMetrics` is the distinct confirmed error→zero path: it destructures only `count` from six queries and ignores each `error`.
- The current `getAdminIntelligenceData` queries `topProducts` and `marketplaceDist` using raw `OUTBOUND_CLICK` events and metadata; this is not a demonstrated aggregation by product or marketplace.
- Its `ctr` calculation divides `OUTBOUND_CLICK` by `PRODUCT_VIEW`. A product-page view is not a verified eligible ad impression. Do not call this advertising CTR.

## Scope

### Track A — fail-closed metrics endpoint

1. Inspect every consumer of `getAdminMetrics` and its expected response contract.
2. Preserve the existing endpoint and field names unless compatibility review proves a safe migration.
3. Capture and check all six Supabase query errors individually; a failed count must fail the endpoint, never return zero.
4. Keep legitimate zero counts as zero.
5. Add regression coverage for all six query failures and successful zero/nonzero values using the repository's existing test conventions. Do not introduce production DB dependencies.
6. If direct unit testing is not viable without refactoring, extract a small pure helper that maps query results to the existing response and test the helper. Do not weaken the Owner middleware or expose service-role data.

### Track B — intelligence semantic integrity

1. Inspect dashboard consumers of `kpis.ctr`, `charts.topProducts` and `charts.marketplaceDist`.
2. Avoid silently changing the API shape used by the dashboard.
3. Rename misleading labels to truthful observed semantics (e.g. outbound-click events / click-to-product-view ratio) where compatible.
4. Do not claim a real CTR until the event taxonomy proves eligible impressions with stable placement/campaign identity, deduplication and a matching population/window.
5. Do not aggregate raw metadata into a product/marketplace ranking unless fields are schema-validated and mapped to canonical IDs; omit unsupported chart data or replace with explicit, correctly named click-event summaries.
6. Bound source queries before fetching; do not retrieve unbounded marketplace click rows.
7. Preserve consent/opt-out and privacy boundaries from Sprint 380. Do not reintroduce opted-out or anonymous Social Proof activity into public metrics.

### Track C — evidence and documentation

1. Add contract tests for the pure metric semantics and query-error handling.
2. Wire tests into Sprint 33 QA and Hub V1 QA if they are the established pattern for the affected domain.
3. Add a Sprint 381 evidence note recording changed files, exact assertions, limitations and score decision.
4. Run focused tests, TypeScript, ESLint, production build, Hub V1 Integration QA, Sprint 33 QA and authenticated four-profile E2E at the final release HEAD.
5. Confirm all release gates use exactly the same HEAD before any release PR merge.

## Non-goals / safety

- No production or remote Supabase migrations/writes.
- No real traffic, campaign, paid spend, sales, orders, payment, settlement, commission, payout or provider callback claims.
- No fabricated impressions, CTR, ROAS, conversion or marketplace distribution.
- No new analytics event taxonomy unless an existing first-party impression source and placement identity are verified in code and schema.
- No change to Shadow Master (single Owner) or role boundaries.
- No new external service, API, credentials or paid staging.
- No duplicate dashboard or competing inventory document.

## Acceptance criteria for Sprint 381

- [ ] `getAdminMetrics` distinguishes legitimate zero from any query failure.
- [ ] Each of the six query errors has regression coverage.
- [ ] Existing consumers remain compatible or are deliberately migrated with tests.
- [ ] Product/marketplace charts no longer imply aggregation that source queries do not perform.
- [ ] CTR-like display is accurately labelled or withheld unless a valid impression denominator is proven.
- [ ] Raw event reads are bounded and canonicalized where aggregation is retained.
- [ ] Sprint 380 Social Proof opt-out behavior remains covered.
- [ ] Hub V1 QA, Sprint 33 QA and authenticated four-profile E2E all pass on the same final HEAD.
- [ ] Evidence note and inventory are updated.
- [ ] V1 score remains unchanged unless a separate criterion owner accepts an exact rubric closure with sufficient evidence.

## Strategy upgrade carried forward

Every metric must carry a declared semantic contract: numerator, denominator, eligible population, event identity, time window, deduplication, consent scope, source of truth, missing-data behavior and whether the result is descriptive or causal. Dashboard UI must disclose when a metric is partial, unavailable or not comparable. This is an additive quality gate; it does not replace the hybrid sprint/child-PR/release process.
