import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(
  "supabase/migrations/20261231235000_copy3_p08_campaign_schedule_runner.sql",
  "utf8",
);

test("P08 scheduled campaign runner is serialized and idempotent", () => {
  assert.match(migration, /pg_advisory_xact_lock/);
  assert.match(migration, /rubi_primary_master/);
  assert.match(migration, /system:scheduler/);
  assert.match(migration, /WHERE id = v_campaign\.id\s+AND status IN \('scheduled', 'active'\)/);
  assert.match(migration, /WHERE id = v_campaign\.id\s+AND status = 'scheduled'/);
  assert.match(migration, /RUBI_CAMPAIGN_AUTO_ACTIVATED/);
  assert.match(migration, /RUBI_CAMPAIGN_AUTO_ENDED/);
});

test("P08 runner activates only approved campaigns inside their time window", () => {
  assert.match(migration, /approval_status = 'approved'/);
  assert.match(migration, /approved_at IS NOT NULL/);
  assert.match(migration, /approved_by IS NOT NULL/);
  assert.match(migration, /starts_at <= p_now/);
  assert.match(migration, /ends_at > p_now/);
});

test("P08 runner is service-role only and does not install a scheduler", () => {
  assert.match(migration, /REVOKE ALL ON FUNCTION public\.rubi_process_due_campaigns/);
  assert.match(migration, /GRANT EXECUTE ON FUNCTION public\.rubi_process_due_campaigns\(timestamptz\)\s+TO service_role/);
  assert.doesNotMatch(migration, /cron\.schedule|CREATE EXTENSION/i);
});

test("P08 scheduler audit is visibly attributed to the system, not a human approver", () => {
  const auditUi = readFileSync("src/components/admin/RubiAdminAuditHistory.tsx", "utf8");
  assert.match(auditUi, /system:scheduler/);
  assert.match(auditUi, /Sistema RUBI/);
});
