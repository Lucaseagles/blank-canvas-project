# Sprint 376 — logical Story archive and audited restore

Date: 2026-11-30  
Base: `43e6d8f5036bc551a073da3eabda49ab6ccce94b` (Sprint 375 merged)  
Classification: **coverage partial + upgrade; no V1 point conversion requested**.

## Delivery

### Logical archive

Migration: `20261130150000_rubi_story_logical_archive_restore.sql`

- Adds `rubi_movements.archived_at` with partial indexes for active and archived product views.
- Replaces the movement archive branch: it now sets `archived_at`, increments the optimistic revision and writes the existing atomic audit event. It no longer physically deletes the movement.
- Linked variants remain intact during archive; the existing `ON DELETE CASCADE` is no longer invoked by the normal archive action.
- Active movement reads filter out archived rows.
- Variant create/update/delete RPC rejects archived parents, preventing edits while the movement is archived.
- Database triggers independently serialize variant writes, Story approval, page publication and creator-team assignment writes against the parent movement row, closing the race between server preflight and concurrent archive.
- Version capture distinguishes `archive` and `restore` events. Snapshots remain append-only.

### Restore as a new revision

The new `rubi_restore_movement_version` RPC:
- Validates the Owner role inside PostgreSQL.
- Requires the selected immutable movement snapshot to belong to the requested movement.
- Requires the original product to still exist.
- Rejects restoration when the movement is already active.
- Checks the expected current revision for archived rows.
- Restores the selected editorial snapshot and clears `archived_at`.
- Computes a revision greater than every previously captured movement revision.
- Restores the variant set that was active at the selected movement snapshot timestamp; variants explicitly deleted before that point remain deleted.
- Gives restored variants a revision greater than their prior history and records their new snapshots.
- Writes the restoration audit event in the same transaction. Any failure rolls back the movement, variants, snapshots and audit together.

### Owner interface

- The Master movement panel now has an archived-items list per product.
- Restore requires an explicit confirmation.
- The success message reports the new movement revision and number of restored variants.
- The selected movement editor displays its immutable version history.
- The selected variant editor also displays its own immutable creative/page snapshot history.
- Archive confirmation now accurately says the operation is reversible and preserves linked variants.

### Automated evidence

The existing disposable PostgreSQL smoke is extended to verify:
1. Logical archive retains the movement row and linked variant rows.
2. Archive appends an `archive` snapshot rather than a `delete` snapshot.
3. Archived movement cannot be edited through the variant RPC.
4. Non-Owner cannot restore.
5. Owner restoration creates a strictly newer movement revision.
6. Variant active at the selected archive snapshot is restored.
7. A variant explicitly deleted before archive is not resurrected.
8. Restore appends a new immutable `restore` snapshot.
9. Forced restore-audit failure rolls back the movement, variant changes and both snapshots.
10. Existing append-only and atomic update-audit rollback assertions continue to run.

The workflow runs this smoke only against its disposable local Supabase database.

## Compatibility and boundaries

- New archive actions are reversible and preserve variants.
- Historical rows physically deleted before this migration remain represented by Sprint 375 snapshots, but the new Master restore list currently targets logically archived rows. A separate legacy-recovery path is not included.
- Restore is offered for archived movement snapshots in the Master UI; it does not silently publish creatives, launch campaigns, alter checkout, or send messages.
- No remote Supabase project or production database was modified.
- No authentication, user-role, profile, checkout, payment, partner commission, or Shadow Master identity changes were made.

## Score

The operational V1 ledger remains **39/48 = 81.3%** until the exact row-level 02.3 acceptance rubric is reconciled and the CI evidence is green. This sprint materially advances version history and restore behavior but does not claim a point before validation.
