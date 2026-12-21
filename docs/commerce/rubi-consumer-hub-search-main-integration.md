# RUBI consumer Hub search — integration on main

## Purpose
Prepare the consumer-facing RUBI Store search, Hub favorites and Hub browsing history for integration on top of `main`, without importing the unrelated history of the intermediate branch.

## Scope to preserve
- Keep `hub_products` distinct from legacy `products`.
- Keep legacy product search, favorites and history behavior intact.
- Only show published Hub products whose supplier is active, checkout is verified, checkout URL passes RUBI validation, and retail price is positive.
- Hub favorites and history are per authenticated user.
- History hide-state does not delete immutable analytics events.
- No payment, sale, commission or payout state is inferred from a view, favorite, or external checkout redirect.

## Current integration branch
This branch starts from `main` and currently contains only the two schema migrations below:
- `20261221130000_rubi_hub_product_history_support.sql`
- `20261221131500_rubi_hub_favorites_support.sql`

They have been copied as isolated changes from PR #482. They are not deployed to any Supabase environment.

## Required code changes still to port and validate
1. Add the authenticated Hub history resolver to `src/lib/hub-catalog.functions.ts`, preserving existing owner and merchant functions.
2. Add Hub favorite toggle and mixed legacy/Hub favorite retrieval to `src/lib/engagement.functions.ts`.
3. Add Hub favorite control to `src/routes/hub-product.$productId.tsx`.
4. Add a separate RUBI Store result section to `src/routes/search.tsx`; do not alter legacy search semantics.
5. Add Hub favorite cards to `src/routes/favorites.tsx`.
6. Add Hub product history mapping and per-user hide behavior to `src/routes/history.tsx` and `src/components/product/ContinueBrowsing.tsx`.
7. Update Supabase generated types and contract/E2E tests for the new schema and flows.

## Database validation gates
- Confirm the main migration history creates `favorites`, `hidden_from_recently_viewed`, and `hub_products` before these migrations run.
- Confirm existing rows satisfy exactly-one-target checks before validation.
- Confirm RLS and grants restrict reads/writes to the authenticated owner; server-side admin reads must return only safe public product fields.
- Confirm the unique indexes support the exact PostgREST `onConflict` targets used by history upserts.
- Run migrations against an isolated test database first. Do not deploy them to production as part of this integration branch.

## Required CI / QA gates
- Build, TypeScript and lint.
- Migration application and schema/type consistency.
- Contract tests for catalog separation and published-product eligibility.
- Authenticated consumer E2E: search result -> Hub detail -> favorite -> favorites list -> reload -> unfavorite.
- Authenticated consumer E2E: Hub product view -> history -> hide -> reload -> hidden item remains absent.
- Regression E2E for legacy products, favorites, history and unauthenticated behavior.
- Mobile and desktop checks for loading, empty, error and populated states.

## Status
Work in progress. The branch is not ready for review or merge until the code port and all gates above pass. No production database or deployment has been changed.
