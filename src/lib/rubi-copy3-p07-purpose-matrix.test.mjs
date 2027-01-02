import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const matrix = readFileSync(
  new URL("../../docs/privacy/copy-3-p07-purpose-dataflow-and-consent-matrix.md", import.meta.url),
  "utf8",
);

test("Copy 3 P07 matrix inventories the independent telemetry writers", () => {
  for (const source of [
    "src/routes/__root.tsx",
    "src/components/PopupTimingController.tsx",
    "src/lib/analytics.ts",
    "src/lib/personalization.functions.ts",
    "src/lib/social-cross-promo.functions.ts",
    "src/lib/rubi-onboarding-quiz.functions.ts",
    "src/routes/product/$slug.tsx",
    "src/routes/profile.tsx",
    "src/components/search/InstantSearch.tsx",
    "src/components/product/ProductCard.tsx",
    "src/components/product/CategoryStrip.tsx",
    "src/components/product/BannerCarousel.tsx",
    "src/routes/videos.tsx",
    "src/hooks/useEngagement.tsx",
  ]) {
    assert.ok(matrix.includes(source), `missing audited source: ${source}`);
  }
});

test("Copy 3 P07 matrix keeps distinct purposes and existing controls separate", () => {
  for (const token of [
    "profiles.whatsapp_opt_in",
    "user_preferences.show_in_social_proof",
    "notification_preferences.push_enabled",
    "user_preferences.preferred_categories",
    "record_consumer_interest_signal",
    "grant_points",
    "recently_shown",
    "content_affinity_log",
    "search_history",
  ]) {
    assert.ok(matrix.includes(token), `missing purpose/control distinction: ${token}`);
  }
});

test("Copy 3 P07 matrix forbids premature UI, schema and implicit consent", () => {
  assert.match(matrix, /não criar UI que prometa controle ainda não aplicado no servidor/i);
  assert.match(matrix, /Não presumir que ausência de registro signifique aceitação/i);
  assert.match(matrix, /Não criar booleano global de consentimento/i);
  assert.match(matrix, /replay em PostgreSQL descartável/i);
  assert.match(matrix, /Nenhuma alteração de produção\/staging/i);
});

test("Copy 3 P07 matrix requires consent denial to preserve essential journeys", () => {
  for (const journey of ["login", "navegação", "busca", "reprodução", "suporte", "checkout"]) {
    assert.ok(matrix.includes(journey), `missing essential journey: ${journey}`);
  }
  assert.match(matrix, /Falhar fechado para tratamento opcional/i);
  assert.match(matrix, /troca de conta A → B ou logout/i);
});
