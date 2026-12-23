import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const journey = read("../../docs/commerce/rubi-commerce-journey-observability.md");
const finance = read("../../docs/finance/rubi-financial-control-center-foundation.md");
const analytics = read("./analytics.ts");
const precheckout = read("../components/store/RubiPreCheckout.tsx");
const declarationMigration = read("../../supabase/migrations/20261215110000_rubi_consumer_purchase_declaration_rpc.sql");

test("commerce contract separates behavior, order, evidence and settlement", () => {
  for (const phrase of [
    "Behavior event",
    "Commercial order",
    "Payment evidence",
    "Financial entry/settlement",
    "redirect_only",
    "report_import",
    "attribution_unverified",
  ]) assert.ok(journey.includes(phrase), phrase);
});

test("current external pre-checkout is explicitly an intent, never a paid order", () => {
  assert.match(precheckout, /RUBI_EVENT\.CHECKOUT_CTA_CLICKED/);
  assert.match(precheckout, /RUBI_EVENT\.CHECKOUT_REDIRECT_STARTED/);
  assert.match(precheckout, /const continueToSupplier = async/);
  assert.match(journey, /does not prove that the destination accepted an order or payment/);
  assert.match(journey, /Client-generated events are untrusted observations/);
});

test("the target first-party cart requires immutable order snapshots and idempotency", () => {
  assert.match(journey, /rubi_carts/);
  assert.match(journey, /rubi_cart_items/);
  assert.match(journey, /rubi_orders/);
  assert.match(journey, /rubi_order_items/);
  assert.match(journey, /idempotent order events/);
});

test("client analytics remains a behavioral signal, not financial authority", () => {
  assert.match(analytics, /export async function trackEvent/);
  assert.match(analytics, /Promise<boolean>/);
  assert.match(journey, /Client-generated events are untrusted observations/);
  assert.match(finance, /cannot promote intent into a confirmed sale or cash receipt/);
});


test("analytics writer shares the app-shell identity keys for one journey timeline", () => {
  const root = read("../routes/__root.tsx");
  assert.match(analytics, /const ANON_KEY = "analytics_anonymous_id"/);
  assert.match(analytics, /const SESSION_KEY = "analytics_session_id"/);
  assert.match(root, /const key = "analytics_session_id"/);
  assert.match(root, /localStorage.getItem\("analytics_anonymous_id"\)/);
});

test("outbound analytics stores destination host, never affiliate query tokens", () => {
  assert.match(analytics, /destination_host: destinationHost/);
  assert.doesNotMatch(analytics, /url: affiliateUrl/);
  assert.match(analytics, /new URL\(affiliateUrl\)\.hostname/);
});


test("marketplace acquisition CTA cannot appear actionable without a validated destination", () => {
  const productCard = read("../components/product/ProductCard.tsx");
  assert.match(productCard, /disabled=\{!affiliateUrl\}/);
  assert.match(productCard, /if \(!affiliateUrl\) return/);
  assert.match(productCard, /Link indisponível/);
  assert.match(productCard, /validateLink\(/);
  assert.match(productCard, /trackOutboundClick\(/);
});


test("consumer purchase declaration is authenticated, correlated and never payment proof", () => {
  assert.match(precheckout, /setAuthenticatedUserId\(data\.user\?\.id \?\? null\)/);
  assert.match(precheckout, /rubi_submit_consumer_purchase_declaration/);
  assert.match(declarationMigration, /declaration_type.*consumer_self_declaration/);
  assert.match(declarationMigration, /awaiting_external_reconciliation/);
  assert.match(declarationMigration, /payment_status.*unknown/);
  assert.match(precheckout, /p_journey_attempt_id: returnAttempt\.id/);
  assert.match(precheckout, /if \(!returnAttempt \|\| !authenticatedUserId/);
  assert.match(precheckout, /Declaração registrada — aguardando conciliação externa/);
  assert.match(precheckout, /não confirma pagamento/);
  assert.match(precheckout, /returned\.length === 1/);
  assert.match(precheckout, /serverIntentRecorded: serverAttemptId !== null/);
  assert.match(precheckout, /item\.serverIntentRecorded === true && !item\.returnObservedAt/);
  assert.match(precheckout, /item\.serverIntentRecorded === true && typeof item\.returnObservedAt/);
  assert.match(declarationMigration, /if auth\.uid\(\) is null then\s+return null/);
  assert.match(declarationMigration, /to authenticated;/);
  assert.match(declarationMigration, /pg_advisory_xact_lock/);
  assert.match(declarationMigration, /grant execute .* to authenticated/i);
  assert.match(declarationMigration, /revoke all .* from public, anon/i);
  assert.match(declarationMigration, /duplicate.*true/s);
  assert.match(declarationMigration, /checkout_attempt_not_found_for_user/);
  assert.match(declarationMigration, /ae\.user_id = v_user_id/);
  assert.match(declarationMigration, /create or replace function public\.rubi_record_checkout_intent/);
  assert.match(declarationMigration, /security definer/);
  assert.match(declarationMigration, /'checkout_intent_recorded'/);
  assert.match(declarationMigration, /event_type <> 'checkout_intent_recorded'/);
  assert.match(declarationMigration, /ae\.event_type = 'checkout_intent_recorded'/);
  assert.match(declarationMigration, /ae\.id = p_journey_attempt_id/);
  assert.match(declarationMigration, /ae\.product_id = p_product_id/);
  assert.match(declarationMigration, /ae\.metadata->>'journey_attempt_id' = p_journey_attempt_id::text/);
  assert.match(declarationMigration, /unknown_hub_product/);
  assert.match(declarationMigration, /from public\.hub_products hp where hp\.id = p_product_id/);
  assert.match(precheckout, /declarationError, setDeclarationError/);
  assert.match(precheckout, /setDeclarationError\(null\)/);
  assert.match(precheckout, /declarationError && <p role="alert"/);

});
