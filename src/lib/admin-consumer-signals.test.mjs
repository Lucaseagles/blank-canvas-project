import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(new URL("../../supabase/migrations/20261229170000_admin_privacy_safe_consumer_signals.sql", import.meta.url), "utf8");
const server = readFileSync(new URL("./admin-consumer-signals.functions.ts", import.meta.url), "utf8");
const page = readFileSync(new URL("../routes/admin/consumer-signals.tsx", import.meta.url), "utf8");

test("consumer signal RPC returns only aggregate counts and no individual activity", () => {
  for (const key of ["favorites_total", "history_total", "searches_total", "hidden_recent_total", "interest_profiles_total", "active_users_30d"]) {
    assert.ok(migration.includes("'" + key + "'"));
  }
  assert.ok(migration.includes("count(distinct user_id)"));
  assert.ok(migration.includes("Never returns user IDs"));
  assert.ok(!/[\'"]user_id[\'"]\s*,/i.test(migration), "the JSON response must not expose a user_id key");
});

test("aggregate RPC is Owner-authorized and server-role only", () => {
  assert.ok(migration.includes("Owner authorization required"));
  assert.ok(migration.includes("revoke all on function public.rubi_get_consumer_signal_aggregates"));
  assert.ok(migration.includes("to service_role"));
  assert.ok(server.includes("middleware([requireOwnerRole])"));
  assert.ok(server.includes("rubi_get_consumer_signal_aggregates"));
});

test("admin dashboard explains privacy boundary and never renders user-level fields", () => {
  assert.ok(page.includes("Somente agregados"));
  assert.ok(page.includes("Privacidade preservada"));
  assert.ok(page.includes("histórico individual"));
  assert.ok(page.includes("termos digitados"));
  assert.ok(!page.includes("user_id"));
  assert.ok(!page.includes("query_text"));
});
