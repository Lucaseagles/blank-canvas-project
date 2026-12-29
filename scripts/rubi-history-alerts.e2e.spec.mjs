import { test, expect } from "@playwright/test";

const projectRef = "akfvkjarpgocdsieuvvq";
const qaUserId = "00000000-0000-4000-8000-000000000001";
const qaUser = {
  id: qaUserId,
  aud: "authenticated",
  role: "authenticated",
  email: "consumer-qa@example.invalid",
  app_metadata: { provider: "email", providers: ["email"] },
  user_metadata: {},
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};
// Prevent browser QA from writing analytics to the connected Supabase project.
test.beforeEach(async ({ page }) => {
  await page.route("**/rest/v1/rpc/track_event**", (route) => route.fulfill({
    status: 200,
    headers: { "content-type": "application/json" },
    body: "null",
  }));
});

const qaSession = {
  access_token: "rubi-browser-qa-access-token",
  token_type: "bearer",
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  refresh_token: "rubi-browser-qa-refresh-token",
  user: qaUser,
};

async function installReadOnlyConsumerSession(page) {
  await page.addInitScript(({ key, session }) => {
    localStorage.setItem(key, JSON.stringify(session));
  }, { key: `sb-${projectRef}-auth-token`, session: qaSession });

  await page.route("**/auth/v1/user**", (route) => route.fulfill({
    status: 200,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(qaUser),
  }));
}

async function mockEmptyHistory(page) {
  await page.route("**/rest/v1/hidden_from_recently_viewed**", (route) => route.fulfill({
    status: 200,
    headers: { "content-type": "application/json", "content-range": "*/0" },
    body: "[]",
  }));
  await page.route("**/rest/v1/analytics_events**", (route) => route.fulfill({
    status: 200,
    headers: { "content-type": "application/json", "content-range": "*/0" },
    body: "[]",
  }));
}

for (const viewport of [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1366, height: 768 },
]) {
  test.describe(`History and Alerts — ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test("Histórico vazio mostra o painel e os três contadores zerados", async ({ page }) => {
      await installReadOnlyConsumerSession(page);
      await mockEmptyHistory(page);
      await page.goto("/history", { waitUntil: "domcontentloaded" });

      await expect(page.getByRole("heading", { name: "Continue de onde parou" })).toBeVisible();
      const summary = page.getByRole("region", { name: "Resumo do histórico" });
      await expect(summary).toBeVisible();
      await expect(summary.getByText("Descobertas salvas")).toBeVisible();
      await expect(summary.getByText("Produtos")).toBeVisible();
      await expect(summary.getByText("Vídeos")).toBeVisible();
      await expect(summary.getByText("0", { exact: true })).toHaveCount(3);
      await expect(page.getByRole("heading", { name: "Seu histórico está vazio" })).toBeVisible();
      await expect(page.getByRole("alert")).toHaveCount(0);
    });

    test("falha real na consulta do Histórico aparece como erro recuperável, não como vazio", async ({ page }) => {
      await installReadOnlyConsumerSession(page);
      await page.route("**/rest/v1/hidden_from_recently_viewed**", (route) => route.fulfill({
        status: 200,
        headers: { "content-type": "application/json", "content-range": "*/0" },
        body: "[]",
      }));
      await page.route("**/rest/v1/analytics_events**", (route) => route.fulfill({
        status: 503,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: "QA_HISTORY_QUERY_ERROR", message: "Falha simulada de consulta" }),
      }));
      await page.goto("/history", { waitUntil: "domcontentloaded" });

      await expect(page.getByRole("heading", { name: "Não foi possível carregar seu histórico" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Tentar novamente" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Seu histórico está vazio" })).toHaveCount(0);
    });

    test("Alertas apresenta uma entrada clara para quem ainda não entrou", async ({ page }) => {
      await page.goto("/alerts", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "Acompanhe seus alertas" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Entrar ou criar conta" })).toBeVisible();
      await expect(page.locator("body")).toBeVisible();
    });
  });
}
