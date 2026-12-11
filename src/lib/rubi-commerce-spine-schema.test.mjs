import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const sql = await readFile(new URL("../../supabase/migrations/20261211120000_rubi_commerce_spine.sql", import.meta.url), "utf8");

test("Sprint 382 creates only the five persistent commerce-spine tables", () => {
  for (const table of ["rubi_carts", "rubi_cart_items", "rubi_orders", "rubi_order_items", "rubi_order_events"]) {
    assert.match(sql, new RegExp("create table public\\." + table + "\\b", "i"));
  }
  assert.doesNotMatch(sql, /create table public\\.(?:commission|payout|ledger)/i);
});

test("catalog identity is explicit and exactly one catalog FK is populated", () => {
  for (const table of ["rubi_cart_items", "rubi_order_items"]) {
    assert.match(sql, new RegExp("constraint " + table + "_exact_catalog_fk check", "i"));
    assert.match(sql, /source_kind='hub_product'[\\s\\S]*?hub_product_id is not null and marketplace_product_id is null/i);
    assert.match(sql, /source_kind='marketplace_product'[\\s\\S]*?marketplace_product_id is not null and hub_product_id is null/i);
  }
  assert.match(sql, /references public\\.hub_products\\(id\\)/i);
  assert.match(sql, /references public\\.products\\(id\\)/i);
});

test("orders are idempotent, immutable snapshots with minor-unit totals", () => {
  assert.match(sql, /unique index rubi_orders_user_idempotency[\\s\\S]*?on public\\.rubi_orders\\(user_id,idempotency_key\\)/i);
  assert.match(sql, /unit_price_minor bigint/i);
  assert.match(sql, /total_minor = subtotal_minor - discount_minor \+ shipping_minor \+ tax_minor/i);
  assert.match(sql, /references public\\.hub_partner_customer_acquisitions\\(customer_user_id\\) on delete set null/i);
});

test("payment confirmation is deliberately unavailable in Sprint 382", () => {
  assert.match(sql, /status in \\('draft','pending_payment','redirected','cancelled','expired'\\)/i);
  assert.doesNotMatch(sql, /status in \\([^)]*paid|status in \\([^)]*fulfilled|status in \\([^)]*refunded/i);
  assert.match(sql, /checkout redirect never proves payment/i);
});

test("events are append-only and browser roles cannot mutate commerce tables", () => {
  assert.match(sql, /before update or delete on public\\.rubi_order_events/i);
  assert.match(sql, /revoke all on public\\.rubi_carts[\\s\\S]*?from public,anon,authenticated/i);
  assert.match(sql, /grant select on public\\.rubi_carts[\\s\\S]*?to authenticated/i);
  assert.match(sql, /grant all on public\\.rubi_carts[\\s\\S]*?to service_role/i);
});
