# Copy 03/09 — P08 campaign schedule runner

## Delivered contract

The existing `campaigns` table now has a scheduler-ready, idempotent transition function in the campaign approval chain:

- Only campaigns with Owner approval evidence (`approval_status=approved`, `approved_at`, `approved_by`) can transition from `scheduled` to `active`.
- A campaign can activate only inside its configured `starts_at` / `ends_at` window.
- Scheduled campaigns whose end time has passed and active campaigns whose end time has passed transition to `ended`.
- A transaction-scoped advisory lock serializes concurrent invocations.
- State changes and audit events occur in the same transaction; repeated invocations do not create duplicate transitions.
- The audit uses the configured RUBI primary system actor and a `system:scheduler` marker; the admin audit UI labels it as the RUBI scheduler rather than attributing the action to the human who approved the campaign.
- Execution is revoked from PUBLIC, anon and authenticated and granted only to service_role.

## Explicit operational boundary

This migration supplies the database transition runner only. It does **not** install pg_cron, configure a Supabase scheduled invocation, create secrets, or prove that a production scheduler is active. The runner must be wired to an approved scheduler in the deployment environment and then verified with operational evidence. No scheduler was installed and no production/staging migration was applied as part of this PR.

## Safety

No new campaign table, queue or audit table is introduced. Legacy campaigns retain their legacy approval status and are not silently promoted by this runner. The runner never activates an unapproved campaign.
