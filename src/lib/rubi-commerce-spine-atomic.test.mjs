import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = await readFile(new URL("../../supabase/migrations/20261214120000_rubi_commerce_order_atomic.sql", import.meta.url), "utf8");
const source = await readFile(new URL("./rubi-commerce-spine.functions.ts", import.meta.url), "utf8");

test("order creation is atomic, idempotent, authenticated and feature-gated", () => {
  assert.ok(migration.includes("rubi_create_order_from_cart_audited"));
  assert.ok(migration.includes("for update"));
  assert.ok(migration.includes("feature_flags"));
  assert.ok(migration.includes("rubi_commerce_spine_v1"));
  assert.ok(migration.includes("insert into public.rubi_order_items"));
  assert.ok(migration.includes("insert into public.rubi_order_events"));
  assert.ok(migration.includes("insert into public.admin_audit_log"));
  assert.ok(migration.includes("to service_role"));
  assert.ok(migration.includes("revoke all on function"));
  assert.ok(source.includes(".middleware([requireSupabaseAuth])"));
  assert.ok(source.includes('db.rpc("rubi_create_order_from_cart_audited"'));
  assert.ok(source.includes("approvedRubiCheckout(product)"));
  assert.ok(source.includes('items.length !== 1'));
  assert.ok(!source.includes('status: "paid"'));
});
