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


test("consumer pre-checkout presents a premium, responsive and transparent purchase-review hierarchy", () => {
  assert.match(component, /RUBI EAGLES · JORNADA DE COMPRA/);
  assert.match(component, /Sua escolha, com clareza em cada etapa/);
  assert.match(component, /Transparência na oferta/);
  assert.match(component, /Cadastro não obrigatório/);
  assert.match(component, /Pagamento no fornecedor/);
  assert.match(component, /Preço informado no catálogo RUBI/);
  assert.match(component, /O fornecedor confirma o valor final, disponibilidade, frete e condições/);
  assert.match(component, /rounded-\\[2rem\\].*shadow-xl/s);
  assert.match(component, /sm:p-8/);
  assert.match(component, /Continuar para finalizar no fornecedor/);
});


test("anonymous pre-checkout offers direct optional consumer signup, existing login and guest purchase without losing offer return context", () => {
  assert.ok(component.includes('to="/register"') && component.includes('returnTo, audience: "consumer"'));
  assert.match(component, /Criar conta grátis e voltar à oferta/);
  assert.ok(component.includes('to="/auth"') && component.includes('returnTo, audience: "consumer"'));
  assert.match(component, /Já tenho conta — entrar/);
  assert.match(component, /Continuar sem cadastro/);
  assert.match(component, /continue_without_signup/);
  assert.match(component, /start_consumer_signup/);
});


test("consumer account creation and return login use plain language instead of internal operator terminology", () => {
  const auth = readFileSync(new URL("../routes/auth.tsx", import.meta.url), "utf8");
  const register = readFileSync(new URL("../routes/register.tsx", import.meta.url), "utf8");
  assert.match(auth, /isConsumerJourney \? "Entre na sua conta RUBI"/);
  assert.match(auth, /isConsumerJourney \? "Entrar na RUBI"/);
  assert.match(register, /isConsumerJourney \? "Crie sua conta RUBI"/);
  assert.match(register, /isConsumerJourney \? "Criar minha conta gratuita"/);
  assert.match(register, /isConsumerJourney \? "Seu e-mail"/);
});
