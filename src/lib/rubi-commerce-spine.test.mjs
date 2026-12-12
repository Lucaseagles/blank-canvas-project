import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(new URL("../../supabase/migrations/20261211120000_rubi_commerce_spine.sql", import.meta.url), "utf8");
const smoke = readFileSync(new URL("../../scripts/rubi-local-commerce-spine-smoke.sql", import.meta.url), "utf8");

test("Sprint 382 commerce spine preserves catalog and payment boundaries", () => {
  for (const table of ["rubi_carts","rubi_cart_items","rubi_orders","rubi_order_items","rubi_order_events"]) {
    assert.match(migration, new RegExp("create table public\\." + table + "\\b"));
    assert.match(migration, new RegExp("alter table public\\." + table + " enable row level security"));
  }
  assert.match(migration, /source_kind text not null/);
  assert.match(migration, /hub_product_id uuid references public\\.hub_products/);
  assert.match(migration, /marketplace_product_id uuid references public\\.products/);
  assert.match(migration, /rubi_cart_items_exact_catalog_fk/);
  assert.match(migration, /rubi_order_items_exact_catalog_fk/);
  assert.match(migration, /rubi_orders_user_idempotency/);
  assert.match(migration, /rubi_order_events_append_only/);
  assert.match(migration, /rubi_transition_order_audited/);
  assert.match(migration, /insert into public\\.admin_audit_log/);
  assert.match(migration, /on conflict\\(key\\) do nothing/);
  assert.match(migration, /to_regclass\\('public\\.feature_flags'\\)/);
  assert.match(migration, /status text not null default 'draft'[\\s\\S]*?'redirected','cancelled','expired'/);
  assert.doesNotMatch(migration, /'paid'|'fulfilled'|'refunded'/);
  assert.match(migration, /partner_acquisition_customer_user_id uuid/);
  assert.match(migration, /to_regclass\\('public\\.hub_partner_customer_acquisitions'\\)/);
  assert.doesNotMatch(migration, /create table[^;]*(commission|payout|ledger)/i);
  assert.match(smoke, /four distinct catalog FKs/i);
  assert.match(smoke, /Append-only event trigger missing/i);
  assert.match(smoke, /Authenticated browser role/i);
});
