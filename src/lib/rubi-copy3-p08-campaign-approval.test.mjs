import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("P08 campaign creation and edits return to pending approval and never activate directly", () => {
  const sql = read("../../supabase/migrations/20261231233000_copy3_p08_campaign_approval_gate.sql");
  const api = read("./campaigns.functions.ts");
  const route = read("../routes/admin/campaigns.tsx");
  assert.match(sql, /approval_status text NOT NULL DEFAULT 'legacy'/i);
  assert.match(sql, /approved_at timestamptz/i);
  assert.match(sql, /approved_by uuid REFERENCES auth\.users/i);
  assert.match(sql, /VALUES\(new_name,new_description,new_starts,new_ends,'scheduled','pending',NULL,NULL\)/i);
  assert.match(sql, /approval_status='pending', approved_at=NULL, approved_by=NULL/i);
  assert.match(sql, /Ended campaign cannot be edited; duplicate it instead/);
  assert.match(sql, /IF new_status='active' THEN RAISE EXCEPTION 'Campaign must be approved before activation'/i);
  assert.match(api, /export const approveCampaign = createServerFn/);
  assert.match(api, /p_action: "approve"/);
  assert.match(route, /approveCampaign/);
  assert.match(route, /Aprovar campanha/);
  assert.match(route, /campaign\.approval_status === "approved"/);
  assert.match(route, /status: "scheduled"/);
});

test("P08 campaign approval is Owner-only, validates configuration and records an audit event", () => {
  const sql = read("../../supabase/migrations/20261231233000_copy3_p08_campaign_approval_gate.sql");
  const api = read("./campaigns.functions.ts");
  assert.match(api, /approveCampaign[\s\S]*?middleware\(\[requireOwnerRole\]\)/);
  assert.match(sql, /p_action='approve'/);
  assert.match(sql, /Campaign approval requires at least one enabled channel and one product/);
  assert.match(sql, /approved_at=now\(\), approved_by=p_actor/);
  assert.match(sql, /'RUBI_CAMPAIGN_APPROVED'/);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.rubi_mutate_legacy_campaign_audited/);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.rubi_mutate_legacy_campaign_audited[\s\S]*?TO service_role/);
});

test("P08 activation rejects campaigns without recorded approval", () => {
  const sql = read("../../supabase/migrations/20261231233000_copy3_p08_campaign_approval_gate.sql");
  const route = read("../routes/admin/campaigns.tsx");
  assert.match(sql, /old_campaign\.approval_status<>'approved' OR old_campaign\.approved_at IS NULL OR old_campaign\.approved_by IS NULL/);
  assert.match(sql, /Campaign must be approved before activation/);
  assert.match(sql, /old_campaign\\.starts_at>now\\(\\)[\\s\\S]*Campaign cannot be activated before its scheduled start/);
  assert.match(route, /campaign\\.approval_status === "approved" && Date\\.now\\(\\) >= new Date\\(campaign\\.starts_at\\)\\.getTime\\(\\) && Date\\.now\\(\\) < new Date\\(campaign\\.ends_at\\)\\.getTime\\?/);
  assert.match(sql, /RUBI_CAMPAIGN_DUPLICATED_PENDING_APPROVAL/);
});
