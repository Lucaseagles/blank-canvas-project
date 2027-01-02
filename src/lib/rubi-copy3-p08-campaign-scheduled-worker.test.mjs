import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../../supabase/functions/scheduled-publishing/index.ts", import.meta.url), "utf8");
const workflow = readFileSync(new URL("../../.github/workflows/scheduled-publishing.yml", import.meta.url), "utf8");
const runnerMigration = readFileSync(new URL("../../supabase/migrations/20261231235000_copy3_p08_campaign_schedule_runner.sql", import.meta.url), "utf8");

test("P08 campaigns reuse the existing trusted five-minute OIDC worker", () => {
  assert.match(worker, /supabase\.rpc\("rubi_process_due_campaigns"/);
  assert.match(worker, /p_now: new Date\(\)\.toISOString\(\)/);
  assert.match(worker, /const campaigns = await runDueCampaigns\(\)/);
  assert.match(worker, /campaigns \}\)/);
  assert.match(workflow, /cron: '\*\/5 \* \* \* \*'/);
  assert.match(workflow, /audience=scheduled-publishing/);
  assert.match(worker, /EXPECTED_WORKFLOW_REF = `\$\{REPO\}\/\.github\/workflows\/scheduled-publishing\.yml@\$\{EXPECTED_REF\}`/);
});

test("campaign execution precedes outbound scheduled publishing and fails closed if the runner is unavailable", () => {
  const campaignCall = worker.indexOf("const campaigns = await runDueCampaigns()");
  const publishingCall = worker.indexOf("const publishing = await runScheduledPublishing(limit)");
  assert.ok(campaignCall >= 0 && publishingCall > campaignCall);
  assert.match(worker, /if \(error\) throw new Error\(`Não foi possível processar campanhas aprovadas:/);
  assert.match(worker, /Number\.isInteger\(result\.started\)/);
  assert.match(worker, /Number\.isInteger\(result\.ended\)/);
});

test("the invoked database runner retains approval, idempotence and service-role boundaries", () => {
  assert.match(runnerMigration, /pg_advisory_xact_lock/);
  assert.match(runnerMigration, /approval_status = 'approved'/);
  assert.match(runnerMigration, /approved_at IS NOT NULL/);
  assert.match(runnerMigration, /approved_by IS NOT NULL/);
  assert.match(runnerMigration, /GRANT EXECUTE ON FUNCTION public\.rubi_process_due_campaigns\(timestamptz\)\s+TO service_role/);
});
