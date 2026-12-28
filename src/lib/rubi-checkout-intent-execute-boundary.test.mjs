import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("checkout-intent SECURITY DEFINER RPC is authenticated-only, not anonymous", () => {
  const migration = read("../../supabase/migrations/20261226130000_rubi_checkout_intent_anon_execute_revoke.sql");
  const smoke = read("../../scripts/rubi-local-definer-function-grants-smoke.sql");

  assert.match(migration, /revoke all on function public\\.rubi_record_checkout_intent\\(uuid,text\\)[\\s\\S]*?from public, anon/i);
  assert.match(migration, /grant execute on function public\\.rubi_record_checkout_intent\\(uuid,text\\)[\\s\\S]*?to authenticated/i);
  assert.match(migration, /has_function_privilege\\('anon'[\\s\\S]*?rubi_record_checkout_intent[\\s\\S]*?raise exception 'anon must not execute checkout-intent RPC'/i);
  assert.match(migration, /has_function_privilege\\('authenticated'/i);
  assert.match(migration, /has_function_privilege\\('service_role'/i);
  assert.match(smoke, /anon unexpectedly executes checkout-intent RPC/i);
  assert.match(smoke, /authenticated lost checkout-intent RPC execution/i);
  assert.match(smoke, /service_role lost checkout-intent RPC execution/i);
});
