# Sprint 374 — Story versioning safety contract (02.3)

Date: 2026-11-30  
Base reviewed: `main` at `a343a04eda77051d75153bee63f61ce851fc1426`  
Classification: **coverage preparation / architecture safety; no score delta**.

## Decision summary

Do not implement a snapshot/restore migration until it can be generated and exercised through the repository's Supabase CLI workflow against a disposable PostgreSQL database. The current implementation has two destructive paths that must be addressed together:

1. `archiveRubiMovementAdmin` calls `rubi_mutate_movement_audited(action = 'archive')`. The migration currently implements this action with a physical `DELETE FROM rubi_movements`.
2. `rubi_movement_variants.movement_id` references `rubi_movements.id ON DELETE CASCADE`; deleting a movement therefore deletes its variants.
3. `deleteRubiMovementVariantAdmin` calls `rubi_mutate_variant_audited(action = 'delete')`, which physically deletes the variant.
4. The audited RPCs write revision/status metadata to `admin_audit_log`, not complete prior content snapshots. This is an audit trail, not a recoverable version history.

The UI's success copy says “Rascunho retirado” / “Variante removida”, but the database operations are destructive. Do not present these operations as recoverable archive semantics.

## Existing implementation reviewed

- `src/lib/rubi-movements.functions.ts`: Owner-only server functions for movement list/save/archive.
- `src/lib/rubi-movement-variants.functions.ts`: Owner-only server functions for variant list/save/delete.
- `src/components/store/RubiMovementEngineAdmin.tsx`: movement editor and archive action.
- `src/components/store/RubiMovementVariantsAdmin.tsx`: variant editor and delete action.
- `supabase/migrations/20261111050000_rubi_movements.sql`: movement table, revision counter and RLS/grants.
- `supabase/migrations/20261111060000_rubi_movement_variants.sql`: variant table and cascading FK.
- `supabase/migrations/20261113062000_rubi_movement_atomic_audit.sql`: transactional movement mutation and metadata audit.
- `supabase/migrations/20261113073000_rubi_variant_atomic_audit.sql`: transactional variant mutation and metadata audit.

## Required target behavior

### Version model

- Every successful create/update produces an immutable, complete version snapshot for the affected entity.
- Movement versions include all persisted editorial fields, status, revision, product association, actor and timestamp.
- Variant versions include all persisted creative/page fields, media-rights confirmation, status, parent movement association, actor and timestamp.
- Version rows are append-only for application roles. The server mutation path must not permit editing or deleting an existing snapshot.
- A restore operation reads a selected prior snapshot and creates a **new current revision**. It never rewrites or deletes later versions.
- Version numbers are monotonic per entity and protected by row locking / optimistic expected-revision checks.

### Lifecycle and referential integrity

- “Archive” becomes a logical state transition; it must not physically delete a movement or cascade-delete its variants.
- Variant removal becomes a logical tombstone or explicit archival state; preserve its snapshots and parent relationship.
- Listing defaults may hide archived entities, but the Owner must be able to inspect their history and restore them.
- Product deletion behavior must be separately reviewed before changing the existing `hub_products` FK cascade. This sprint must not silently change catalog deletion semantics.
- Restore must verify the actor is the sole authorized Shadow Master/Owner, the parent movement still exists, and the target snapshot belongs to the requested entity.

### Transaction and security invariants

- Snapshot write, current-row mutation, and audit-log insert occur in one database transaction. Any failure rolls back all three.
- Preserve Owner verification inside the database RPC; do not rely only on UI hiding or a client-supplied role.
- Preserve `SECURITY INVOKER`, empty `search_path`, least-privilege grants and server-side Owner middleware unless a reviewed security design proves a change necessary.
- Never expose service-role credentials to the browser.
- Enforce entity ownership/relationship in SQL: a variant snapshot cannot be restored under a different movement.
- Reject stale expected revisions; test two concurrent edits and restore-vs-edit races.
- Avoid storing unnecessary personal or sensitive data in snapshots.

## Required test plan before merge

### Database tests on a disposable PostgreSQL/Supabase instance

1. Create movement revision 1 and variant revision 1; verify complete snapshots.
2. Update movement and variant; verify old snapshots remain byte-for-byte unchanged and new revisions are appended.
3. Attempt to update/delete snapshots using anon, authenticated and ordinary application roles; expect denial.
4. Archive a movement with variants; verify the movement and variants remain present but are excluded from active lists.
5. Restore an older movement version; verify a new revision is created and all intervening snapshots remain.
6. Restore a variant version; verify it remains attached to the same movement.
7. Attempt cross-movement snapshot restore; expect rejection.
8. Submit stale revision and concurrent mutation requests; verify exactly one valid next revision and no partial snapshot/audit rows.
9. Force an audit or snapshot insert failure; verify the entity mutation rolls back.
10. Verify Owner access succeeds and non-Owner access fails at both server-function and database boundaries.
11. Verify product deletion behavior is unchanged or explicitly covered by a separate approved decision.

### Application tests

- Owner can open version history, inspect a version, and restore with a confirmation step.
- Restoring creates a new revision and refreshes both movement and variant queries.
- Archived movement/variant is not accidentally exposed in consumer, merchant, partner, public Story or checkout surfaces.
- Empty history, deleted legacy rows, malformed snapshot and stale revision fail safely.
- Mobile layout and keyboard-accessible controls are verified.

### Release gates

- Run Supabase CLI migration generation and apply/revert workflow locally; do not invent a migration filename or apply schema changes to production.
- Run the full relevant unit, TypeScript, lint, build and E2E suites on the same PR head.
- Review RLS, grants, foreign keys, indexes, security advisors and negative authorization tests.
- Attach sanitized disposable-database outputs and exact commit/workflow run identifiers.
- No production migration, production write or real customer data is authorized by this contract.

## V1 scoring boundary

The historical Sprint 122 matrix lists 02.3 “Movimentos Story versionados” as 0.5/1.0. The later Sprint 368 operational ledger carries the aggregate 39.0/48 = 81.3% but explicitly says other current row values are not fully reconciled. Therefore:

- Treat 02.3 as a **historical candidate**, not a currently re-certified row value.
- Do not award +0.5 or +1.0 from this design document, a merged PR, or passing static tests alone.
- The Sprint 122 matrix contains one 02.3 row under Story / Marca própria. Do not count that shared Movement Engine capability again under another module unless a separately versioned rubric defines another independent acceptance row.
- Record the actual database, Owner isolation, restore, cascade and browser evidence before requesting acceptance.

## Out of scope

- No production database changes.
- No change to Shadow Master privacy or creation of additional Master accounts.
- No changes to checkout, payment, prices, commissions, product inventory or partner attribution.
- No automated publishing, messaging or external provider calls.
- No claim of real traffic, conversion or sales.

**Sprint 374 outcome:** the destructive behavior and the full safety/acceptance contract are now explicit. Implementation remains gated on a reproducible disposable-database migration/test path. Official V1 score remains **39/48 = 81.3%**.
