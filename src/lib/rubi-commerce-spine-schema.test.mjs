import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const sql = await readFile(new URL("../../supabase/migrations/20261211120000_rubi_commerce_spine.sql", import.meta.url), "utf8");

test("Sprint 382 creates only the five persistent commerce-spine tables", () => {
  for (const table of ["rubi_carts", "rubi_cart_items", "rubi_orders", "rubi_order_items", "rubi_order_events"]) {
    assert.ok(sql.includes("create table public." + table + " ("), "missing table " + table);
    assert.ok(sql.includes("alter table public." + table + " enable row level security"), "missing RLS " + table);
  }
  assert.equal((sql.match(/create table public\./g) ?? []).length, 5);
  assert.ok(!sql.includes("create table public.rubi_commissions"));
  assert.ok(!sql.includes("create table public.rubi_payouts"));
  assert.ok(!sql.includes("create table public.rubi_finance_entries"));
});

test("catalog identity uses two distinct FKs and exact-one CHECKs", () => {
  for (const table of ["rubi_cart_items", "rubi_order_items"]) {
    assert.ok(sql.includes("constraint " + table + "_exact_catalog_fk check"));
    assert.ok(sql.includes("source_kind='hub_product' and hub_product_id is not null and marketplace_product_id is null"));
    assert.ok(sql.includes("source_kind='marketplace_product' and marketplace_product_id is not null and hub_product_id is null"));
  }
  assert.ok(sql.includes("references public.hub_products(id)"));
  assert.ok(sql.includes("references public.products(id)"));
});

test("orders use idempotency, snapshots, minor units and optional first-touch only", () => {
  assert.ok(sql.includes("on public.rubi_orders(user_id,idempotency_key)"));
  assert.ok(sql.includes("unit_price_minor bigint"));
  assert.ok(sql.includes("line_total_minor = unit_price_minor * quantity"));
  assert.ok(sql.includes("partner_acquisition_customer_user_id uuid"));
  assert.ok(sql.includes("Optional reference to immutable first-touch acquisition"));
  assert.ok(!sql.includes("create table public.hub_partner_customer_acquisitions"));
});

test("payment is not confirmed by external redirect", () => {
  assert.ok(sql.includes("check (status in ('draft','pending_payment','redirected','cancelled','expired'))"));
  assert.ok(sql.includes("status='redirected'"));
  assert.ok(sql.toLowerCase().includes("checkout redirect never proves payment"));
  assert.ok(sql.includes("p_next_status in ('redirected','cancelled','expired')"));
  assert.ok(!sql.includes("p_next_status='paid'"));
});

test("events are append-only and the RPC is service-role-only", () => {
  assert.ok(sql.includes("before update or delete on public.rubi_order_events"));
  assert.ok(sql.includes("revoke all on public.rubi_carts,public.rubi_cart_items,public.rubi_orders,"));
  assert.ok(sql.includes("grant select on public.rubi_carts,public.rubi_cart_items,public.rubi_orders,"));
  assert.ok(sql.includes("revoke all on function public.rubi_transition_order_audited"));
  assert.ok(sql.includes("to service_role;"));
  assert.ok(sql.includes("insert into public.admin_audit_log("));
});
