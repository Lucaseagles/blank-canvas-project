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

## Integration with the existing scheduled worker

The existing `.github/workflows/scheduled-publishing.yml` already runs every five minutes and authenticates to the existing `scheduled-publishing` Edge Function with a GitHub OIDC token restricted to the repository's `main` workflow. This Copy 03/09 change reuses that worker instead of creating a second cron, workflow, queue or credential path.

For each trusted invocation, the Edge Function now:
1. Calls `rubi_process_due_campaigns(p_now)` using the service-role Supabase client.
2. Validates the returned counters and processing timestamp.
3. Runs the existing scheduled-post publisher.
4. Returns the campaign transition summary alongside the publishing result.

Campaign processing runs first and fails closed if the database runner is unavailable or returns an invalid result. This avoids reporting a healthy worker run while the campaign transition function is missing.

## Release order and proof boundary

1. Review and integrate the campaign approval + runner migration chain in the approved PR order.
2. Apply the reviewed migrations only through the separately authorized release process.
3. Deploy the updated existing `scheduled-publishing` Edge Function.
4. Verify a real scheduled invocation on `main`, its OIDC authorization, response counters and matching `admin_audit_log` entries.
5. Verify that a repeated invocation creates no duplicate transitions or audit events.

No migration was applied, Edge Function was deployed, production schedule was changed, or real campaign was activated by this PR. Until the release and runtime evidence above exist, the scheduler is **implemented in repository code but not production-homologated**.
