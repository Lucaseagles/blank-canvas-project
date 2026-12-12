import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(new URL("../../supabase/migrations/20261211120000_rubi_commerce_spine.sql", import.meta.url), "utf8");
const smoke = readFileSync(new URL("../../scripts/rubi-local-commerce-spine-smoke.sql", import.meta.url), "utf8");

test("Sprint 382 commerce spine preserves catalog and payment boundaries", () => {
  for (const table of ["rubi_carts","rubi_cart_items","rubi_orders","rubi_order_items","rubi_order_events"]) {
    assert.ok(migration.includes("create table public." + table + " ("), "missing table " + table);
    assert.ok(migration.includes("alter table public." + table + " enable row level security"), "RLS missing for " + table);
  }
  assert.ok(migration.includes("source_kind text not null"));
  assert.ok(migration.includes("references public.hub_products(id)"));
  assert.ok(migration.includes("references public.products(id)"));
  assert.ok(migration.includes("rubi_cart_items_exact_catalog_fk"));
  assert.ok(migration.includes("rubi_order_items_exact_catalog_fk"));
  assert.ok(migration.includes("rubi_orders_user_idempotency"));
  assert.ok(migration.includes("rubi_order_events_append_only"));
  assert.ok(migration.includes("rubi_transition_order_audited"));
  assert.ok(migration.includes("insert into public.admin_audit_log"));
  assert.ok(migration.includes("to_regclass('public.feature_flags')"));
  assert.ok(migration.includes("to_regclass('public.hub_partner_customer_acquisitions')"));
  assert.ok(migration.includes("'draft','pending_payment','redirected','cancelled','expired'"));
  assert.doesNotMatch(migration, /status in \\([^)]*'paid'/);
  assert.doesNotMatch(migration, /status in \\([^)]*'fulfilled'/);
  assert.doesNotMatch(migration, /status in \\([^)]*'refunded'/);
  assert.ok(smoke.includes("four distinct catalog FKs"));
  assert.ok(smoke.includes("Append-only event trigger missing"));
  assert.ok(smoke.includes("Authenticated browser role"));
});
