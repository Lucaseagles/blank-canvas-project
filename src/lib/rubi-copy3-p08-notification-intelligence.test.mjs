import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const server = read("./notification-intelligence.functions.ts");
const migration = read("../../supabase/migrations/20270101020000_copy3_p08_notification_intelligence_metrics.sql");

test("P08 Owner notification intelligence passes the authenticated Owner identity into the service-role RPC", () => {
  const block = server.slice(server.indexOf("export const getNotificationIntelligence"), server.indexOf("export const listNotificationTemplatesAdmin"));
  assert.match(block, /middleware\(\[requireOwnerRole\]\)/);
  assert.match(block, /\.rpc\("get_notification_intelligence",\s*\{\s*p_actor:\s*context\.userId/);
  assert.doesNotMatch(block, /\.rpc\("get_notification_intelligence"\s*\)/);
});

test("P08 metrics separate queued, sent, delivered, failed, unknown and in-app read states", () => {
  assert.match(migration, /status IN \('pending', 'queued'\)/);
  assert.match(migration, /status IN \('sent', 'success'\)/);
  assert.match(migration, /status = 'delivered'/);
  assert.match(migration, /status IN \('failed', 'error'\)/);
  assert.match(migration, /status NOT IN \('pending', 'queued', 'sent', 'success', 'delivered', 'failed', 'error'\)/);
  assert.match(migration, /read IS TRUE/);
  assert.match(migration, /read IS FALSE/);
  assert.match(migration, /read IS NULL/);
  assert.doesNotMatch(migration, /status IN \('sent', 'delivered', 'success'\)/);
});

test("P08 Retention metric counts only an explicitly timestamped choice and keeps the RPC service-role-only", () => {
  assert.match(migration, /retention_enabled IS TRUE AND retention_choice_at IS NOT NULL/);
  assert.match(migration, /public\.has_role\(p_actor, 'owner'::public\.app_role\)/);
  assert.match(migration, /REVOKE ALL ON FUNCTION public\.get_notification_intelligence\(uuid\)[\s\S]*FROM PUBLIC, anon, authenticated/);
  assert.match(migration, /GRANT EXECUTE ON FUNCTION public\.get_notification_intelligence\(uuid\)[\s\S]*TO service_role/);
});
