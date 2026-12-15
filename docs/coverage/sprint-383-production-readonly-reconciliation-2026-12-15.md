# Sprint 383 — production read-only reconciliation (2026-12-15)

**Scope:** read-only inspection of Supabase project `heartful-helper-box` (`akfvkjarpgocdsieuvvq`) and the current GitHub `main` tree. No SQL writes, migrations, data changes, production deploy or provider connection were performed.

## 1. Migration-history reconciliation

| Source | Count / head |
|---|---:|
| Supabase production migration history | 219 migrations |
| Latest production migration | `20261118001747` — `rubi_profile_privilege_hardening_sprint234` |
| SQL migration files in current main tree | 296 |
| Repository migration files newer than production head | 60 |

The 60 newer repository migration files must be reconciled in strict timestamp order before applying any selected migration. They include partner payout, finance-domain, acquisition, commerce and many other feature/security changes. Applying only the commerce spine or finance migrations in isolation would skip prerequisites and could create schema drift. No attempt was made to apply them.

The current repository includes `20261211120000_rubi_commerce_spine.sql`, but production migration history does not include it.

## 2. Relevant production tables

Present in the inspected production public schema (RLS enabled):
- `analytics_events` — 1,429 rows at inspection.
- `admin_audit_log` — 5 rows at inspection.
- `commercial_profiles` — 0 rows at inspection.
- `hub_partner_agreements` — 0 rows.
- `hub_partner_referral_links` — 0 rows.
- `hub_partner_referral_visits` — 0 rows.
- `hub_partner_confirmed_sales` — 0 rows.
- `hub_partner_commission_payouts` — 0 rows.
- `hub_partner_commission_payout_items` — 0 rows.

Not present in the inspected production public table list:
- `rubi_carts`, `rubi_cart_items`, `rubi_orders`, `rubi_order_items`, `rubi_order_events`.

A zero row count is only the current inspection result; it does not define intended business capacity or future state.

## 3. Authorization observations

The read-only `pg_policies` inspection returned explicit policies for:
- `commercial_profiles`: authenticated users can read their own profile and request their own pending profile.
- `admin_audit_log`: owner-only read and owner-scoped insert/management policies.
- `analytics_events`: owner read, authenticated own-event insert and anonymous unattributed insert.

No explicit `pg_policies` rows were returned for `hub_partner_confirmed_sales`, `hub_partner_referral_links`, `hub_partner_referral_visits`, `hub_partner_agreements`, `hub_partner_commission_payouts` or `hub_partner_commission_payout_items` in this inspection. Their RLS flags are enabled. With no applicable policy, direct browser-role access should be treated as unavailable/default-deny; do not add broad policies to make dashboards work. Inspect grants, RPCs and server-function authorization before any access change.

Observed production function signatures:
- `rubi_reconcile_partner_sale_audited(uuid,text,numeric,text,text,timestamptz,uuid)` — `SECURITY INVOKER`.
- `has_role(uuid,app_role)` and `is_owner()` — `SECURITY INVOKER`.

Repository code review on current main:
- `getMyPartnerSalesSummary` validates the supplied Supabase access token with `auth.getUser`, resolves the authenticated approved partner profile, then filters referral links by that profile before reading confirmed sales. It is a server-side projection, not a new ledger.
- `getPartnerSalesReconciliationAdmin` and `reconcilePartnerSaleAdmin` use `requireOwnerRole`; reconciliation calls the existing audited RPC.
- `/partner/portal` already mounts the partner sales summary and finance dashboard components. Do not create a second partner financial dashboard or duplicate confirmed-sale source.

These code observations do not replace deployed runtime tests or grant/policy verification.

## 4. Implementation consequences

1. Do not apply any migration to production until all 60 pending migrations are reconciled, reviewed and deployed through the approved release path.
2. Do not build production Meus pedidos on `rubi_orders` yet; the commerce spine is in repository main but absent from production.
3. Do not treat the current order schema as anonymous-ready: the repository migration requires `user_id NOT NULL` referencing `auth.users`.
4. The current repository order status constraint contains only draft/pending_payment/redirected/cancelled/expired; it does not establish consumer declaration, paid, refunded or fulfillment states.
5. Keep the existing partner summary and audited confirmed-sale/RPC path as the only partner sale/commission source. No duplicate ledger.
6. Keep the global Shadow Master dashboard and partner workspace separate. Global views use Owner-authorized server functions; partner views must resolve the authenticated partner server-side and scope every query to that profile.
7. UTM is attribution metadata only. The manually tested Kairos UTM visibility is not evidence of API, webhook, automatic report delivery or payment callback.
8. First importer implementation must wait until an actual Kairos export file and its status/column semantics are inspected. No CSV/XLSX support is claimed before that.
9. Keep feature flags off until schema, RLS, grants, auth ownership, idempotency, cross-partner isolation, financial calculation and same-HEAD CI/E2E gates pass.

## 5. Current classification

- **Validated:** production migration history and relevant tables were read; RLS policy inventory was read; current-main code references for partner summary/admin reconciliation were inspected.
- **Pending:** reconcile the 60 migration files and exact production schema drift; inspect complete grants and RPC definitions; verify current admin navigation and all dashboard routes; inspect a real Kairos export.
- **Blocked:** production order/declaration features cannot rely on `rubi_orders` until the migration chain is safely deployed and verified.
- **Not authorized/performed:** production migration, production data writes, Kairos API/webhook setup, automatic import, or paid/fulfillment status inference.

This document records an inspection snapshot, not a permanent statement about future production state.
