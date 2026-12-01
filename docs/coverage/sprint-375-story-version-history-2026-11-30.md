# Sprint 375 — immutable Story version history

Date: 2026-11-30  
Base: `main` after Sprint 374 merge  
Classification: **coverage partial / foundational implementation; no score conversion yet**.

## Delivery

This sprint adds an immutable history layer for private RUBI Story movements and their creative variants.

### Database

Migration: `20261130120000_rubi_story_version_history.sql`

- `rubi_movement_versions` stores the complete persisted movement row as JSONB on insert, update and delete.
- `rubi_movement_variant_versions` stores the complete persisted variant row as JSONB on insert, update and delete, including the original parent movement UUID.
- History tables have no foreign key to the current movement/variant rows. A physical deletion or `ON DELETE CASCADE` therefore cannot cascade-delete the historical snapshots.
- RLS is enabled; direct grants to `public`, `anon` and `authenticated` are revoked. The server-side service role receives read-only SELECT.
- Database triggers capture snapshots in the same transaction as the underlying mutation. A failed audit insert rolls back both the row mutation and the snapshot.
- Update/delete attempts against history rows are rejected by an append-only trigger.

### Owner read boundary

`src/lib/rubi-movement-versions.functions.ts` adds two server functions:
- `listRubiMovementVersionsAdmin`
- `listRubiMovementVariantVersionsAdmin`

Both require `requireOwnerRole`, validate UUID input, scope reads to the movement (and both variant + movement for variant history), and cap each response at 50 records.

### Disposable database regression

`scripts/rubi-local-story-version-history-smoke.sql` is wired into the existing `RUBI Local Authenticated E2E — Four Profiles` workflow after the local audience-review fixture is created.

The smoke checks:
1. Initial full movement snapshot.
2. Non-Owner movement mutation rejection.
3. Movement update appends a new version without changing the original.
4. History update/delete is rejected.
5. Audit failure rolls back both movement update and snapshot.
6. Non-Owner variant creation rejection.
7. Initial and updated variant snapshots.
8. Explicit variant deletion snapshot.
9. Parent movement deletion captures its own final snapshot and captures a still-live variant's cascading deletion snapshot.
10. History survives independently of the deleted current rows.

All fixtures run only against the workflow's local disposable Supabase database.

## Important boundaries — not yet complete

This delivery does **not** yet implement:
- Restore selected snapshot as a new current revision.
- Logical archive / tombstone instead of physical deletion.
- A visible version-history and restore interface in the Master UI.
- Actor identity populated directly in every snapshot row; the existing atomic audit log remains the authoritative actor record for each mutation.
- Retention policy / export tooling.

The next implementation must add restore RPCs that preserve immutable past versions, validate Owner authorization inside PostgreSQL, reject stale revisions, and restore a deleted movement before restoring its variants. The UI must expose version inspection and a confirmation-protected restore action. Until then, snapshots are retained and Owner-readable through server functions, but not yet restorable from the product UI.

## Security and production boundary

- No remote Supabase project was modified.
- No production migration was applied.
- No auth, RLS policy, profile, checkout, payment, partner attribution or Shadow Master identity behavior was changed.
- The existing movement and variant delete operations remain destructive in the current application; the prior Sprint 374 copy makes that behavior explicit.

## V1 score

The historical matrix lists 02.3 “Movimentos Story versionados” as a 0.5/1.0 candidate, but the operational 39/48 ledger does not reconcile every current row individually. This sprint creates the first complete immutable snapshots and regression evidence, but restore and visible history management remain outstanding.

**Do not convert a point yet.** Keep the official score at **39/48 = 81.3%** until the exact 02.3 acceptance rubric is re-reconciled and the restore/UI gates pass.
