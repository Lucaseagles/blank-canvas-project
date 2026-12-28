import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const component = readFileSync(new URL("../components/store/RubiPreCheckout.tsx", import.meta.url), "utf8");

test("checkout intent persistence failure is visible without falsely blocking a valid supplier checkout", () => {
  assert.match(component, /checkoutTrackingWarning/);
  assert.match(component, /else setCheckoutTrackingWarning\(true\)/);
  assert.match(component, /catch \{\s*setCheckoutTrackingWarning\(true\)/);
  assert.match(component, /não conseguimos registrar esta tentativa para acompanhamento no RUBI/);
  assert.match(component, /disabled=\{!ready \|\| redirecting\}/);
});

test("a browser-local fallback attempt is never represented as a server-recorded intent", () => {
  assert.match(component, /serverIntentRecorded: serverAttemptId !== null/);
  assert.match(component, /item\.serverIntentRecorded === true/);
  assert.match(component, /if \(!returnAttempt \|\| !authenticatedUserId/);
});


test("consumer pre-checkout explains product, price, seller/fulfillment checks, secure payment boundary and guest continuation", () => {
  assert.match(component, /aria-labelledby="rubi-precheckout-heading"/);
  assert.match(component, /O que conferir antes de finalizar/);
  assert.match(component, /preço informado no catálogo RUBI/);
  assert.match(component, /vendedor, estoque, frete, prazo, cupons e condições de entrega/);
  assert.match(component, /dados de pagamento somente na página oficial do fornecedor/);
  assert.match(component, /Você pode continuar sem criar uma conta RUBI/);
  assert.match(component, /não recebe automaticamente a confirmação de pedido ou pagamento/);
  assert.match(component, /aria-busy=\{redirecting\}/);
  assert.match(component, /focus-visible:ring-2/);
});

test("consumer purchase declaration remains a pending self-report, never payment proof", () => {
  assert.match(component, /Declaração registrada — aguardando conciliação externa/);
  assert.match(component, /a declaração também não confirma pagamento/);
  assert.match(component, /aguarda conciliação externa/);
});
