# Copy 03/09 — P08 Retention Pulse: explicit consumer choice

## Purpose

Retention Pulse is an optional reengagement message, not an essential account, security, support, price-alert or transactional notice. It must not be sent merely because a preference row is missing or because an old database default is true.

## Implemented behavior

- The existing `notification_preferences` row is reused; no parallel preference table is created.
- `retention_choice_at` records when the consumer explicitly changes the Retention Pulse preference.
- New rows default `retention_enabled` to false.
- Existing rows are not backfilled with a choice timestamp. Their historical `true` value is not treated as proof of an explicit choice.
- The consumer preference reader presents legacy `retention_enabled=true` with no choice timestamp as off.
- The retention engine requires both `retention_enabled=true` and `retention_choice_at IS NOT NULL` before queueing an in-app reengagement notification.
- The engine repeats that check after its per-user advisory lock to avoid a race with a concurrent opt-out.
- The administrative metric counts only rows with an enabled preference and an explicit choice timestamp.
- The frequency cap remains a separate control and does not create an opt-in.

## What this does not mean

- `retention_choice_at` is an explicit preference record, not a complete versioned privacy-consent ledger.
- It does not authorize unrelated promotional campaigns, email, push or third-party processing.
- Operational, security, support, price-alert and transactional notifications remain separate.
- No retention period for the choice record is inferred by this implementation.

## Deployment and verification

- Migration: `20261231210000_copy3_p08_retention_explicit_choice.sql`.
- Migration has not been applied to production or staging.
- No existing user rows are updated during this PR; unverified legacy defaults fail closed until the consumer makes a new explicit choice.
- Review the migration and run the approved schema/RLS verification before deployment.
