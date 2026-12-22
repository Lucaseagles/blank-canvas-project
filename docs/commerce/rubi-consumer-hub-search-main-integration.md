# RUBI consumer Hub search — unified integration

## Purpose
Consolidate the consumer-facing demo storefront work from PR #481, Hub search work from #482, and the clean integration scope documented in #483 into one reviewable branch based directly on `main`.

## Unified scope in this branch
- Consumer demo shelves and video examples, explicitly marked as fictitious demonstration content.
- RUBI Store admin/catalog bridge and consumer-facing product routes.
- A separate Hub search section for eligible published `hub_products`, preserving legacy `products` behavior.
- Hub favorites and browsing history, with per-user access and hide behavior.
- Supporting Supabase migrations, generated types, contract tests and authenticated consumer E2E harness.

## Non-duplication and branch strategy
- Branch: `integration/consumer-unified-481-483`.
- Base: `main` at `c1bbf916fc98b3e75688ed9717000eb5fa6c6998`.
- The shared Hub search/favorites/history implementation is represented once; #483 is not layered on top as a duplicate copy.
- The 33-file source set was taken from the current #481/#482 diff content, using #482's HEAD as the source for overlapping files.
- No accumulated intermediate-branch commit history was imported.

## Product and data boundaries
- `hub_products` remains distinct from legacy `products`.
- Demo content is fictitious and does not represent real inventory, price availability, offers or sales.
- Views, favorites and history are not payment confirmation, sales, commissions or payouts.
- Migrations are present in source only. This PR does not deploy or apply them to production.

## Validation status
- Production catalog audit: passed on this PR HEAD using the dedicated read-only role.
- Authenticated local Supabase + consumer E2E: running.
- Install/build/TypeScript/lint: running.
- Hub V1 QA: running.
- General validation: running.

## Merge gate
Merge only after all required checks pass on the exact HEAD of this PR and the diff has been reviewed. If a check fails, fix the consolidated branch and rerun it. Validate migrations in an isolated disposable database; do not bypass production audit or deploy migrations as part of this PR.
