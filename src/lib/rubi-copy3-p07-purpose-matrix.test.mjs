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
  assert.match(matrix, /Nenhuma alteração de produção\\/staging/i);
});

test("Copy 3 P07 matrix requires consent denial to preserve essential journeys", () => {
  for (const journey of ["login", "navegação", "busca", "reprodução", "suporte", "checkout"]) {
    assert.ok(matrix.includes(journey), `missing essential journey: ${journey}`);
  }
  assert.match(matrix, /Falhar fechado para tratamento opcional/i);
  assert.match(matrix, /troca de conta A → B ou logout/i);
});

test("Copy 3 P07 discovery rows retain purpose and non-blocking functional boundaries", () => {
  const requiredRows = [
    ["ProductCard.tsx", "recommendation_view", "recommendation_click", "não tratar clique como intenção de compra confirmada"],
    ["CategoryStrip.tsx", "clique em categoria", "categorias declaradas separadas"],
    ["BannerCarousel.tsx", "banner_view", "promotion_click", "destino devem continuar acessíveis sem analytics opcional"],
    ["videos.tsx", "video_start", "video_complete", "recompensa válida"],
    ["useEngagement.tsx", "após mutação de favorito confirmada", "não condicionar persistência do favorito à telemetria"],
    ["profile.tsx", "PREFERENCE_UPDATED", "não presumir que a ação de salvar autorize analytics geral"],
  ];

  for (const row of requiredRows) {
    for (const token of row) {
      assert.ok(matrix.includes(token), `missing P07 discovery purpose/boundary: ${token}`);
    }
  }
});

test("Copy 3 P07 discovery events are not silently equated with consent or purchase intent", () => {
  assert.match(matrix, /não bloquear navegação nem tratar clique como intenção de compra confirmada/i);
  assert.match(matrix, /não confundir navegação solicitada com autorização para perfil comportamental/i);
  assert.match(matrix, /não condicionar persistência do favorito à telemetria/i);
  assert.match(matrix, /não presumir que a ação de salvar autorize analytics geral/i);
  assert.match(matrix, /não deve bloquear vídeo ou recompensa válida/i);
});

test("Copy 3 P07 matrix separates admin and partner actor telemetry from consumer events", () => {
  for (const token of [
    "src/routes/admin/videos.tsx",
    "ADMIN_VIDEO_PUBLISHED",
    "ADMIN_VIDEO_UNPUBLISHED",
    "ADMIN_VIDEO_DELETED",
    "src/components/partner/PartnerCreativeKit.tsx",
    "RUBI_PARTNER_KIT_COPIED",
    "não são ações do consumidor final",
    "analytics não pode substituir autoria",
    "não ampliar acesso do parceiro a dados de consumidor",
  ]) {
    assert.ok(matrix.includes(token), `missing actor-identity boundary: ${token}`);
  }
});
