import { test, expect } from "@playwright/test";

const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1366, height: 768 },
];

for (const viewport of viewports) {
  test.describe(`Consumer loading guards — ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test.beforeEach(async ({ page }) => {
      // Keep this suite read-only even if a component emits telemetry.
      await page.route("**/rest/v1/rpc/**", (route) => route.fulfill({
        status: 200,
        headers: { "content-type": "application/json" },
        body: "null",
      }));
      await page.route("**/rest/v1/**", (route) => {
        if (["POST", "PATCH", "PUT", "DELETE"].includes(route.request().method())) {
          return route.fulfill({ status: 200, headers: { "content-type": "application/json" }, body: "[]" });
        }
        return route.continue();
      });
    });


    test("Busca instantânea encerra resultados em conteúdo, vazio ou erro recuperável", async ({ page }) => {
      await page.goto("/search", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "Encontre seu próximo achado" })).toBeVisible();
      await page.getByRole("textbox", { name: "Buscar produtos e ofertas" }).fill("rubi-qa-termo-inexistente-20261229");
      await page.waitForTimeout(250);
      await expect.poll(async () => {
        const loading = await page.getByRole("status", { name: "Carregando resultados da busca" }).count();
        const results = await page.getByText(/resultado\(s\) para/).count();
        const empty = await page.getByText(/Nenhum produto encontrado para/).count();
        const failure = await page.getByRole("alert").filter({ hasText: "Não foi possível concluir sua busca agora." }).count();
        return loading === 0 && (results > 0 || empty > 0 || failure > 0);
      }, { timeout: 15_000 }).toBe(true);
      await expect(page.locator("body")).toBeVisible();
    });


    test("Login do consumidor mantém formulário e libera nova tentativa após falha", async ({ page }) => {
      await page.route("**/auth/v1/token**", (route) => route.fulfill({
        status: 400,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: 400, error: "invalid_grant", msg: "Invalid login credentials" }),
      }));
      await page.goto("/auth?audience=consumer", { waitUntil: "domcontentloaded" });
      await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached();
      await expect(page.getByText("Entre na sua conta RUBI", { exact: true })).toBeVisible();
      await page.getByPlaceholder("voce@email.com").fill("qa-consumer@example.invalid");
      await page.getByPlaceholder("••••••••").fill("invalid-qa-password");
      const submit = page.getByRole("button", { name: /Entrar na RUBI/ });
      await submit.click();
      await expect(submit).toBeEnabled({ timeout: 5_000 });
      await expect(submit).toHaveAttribute("aria-busy", "false");
    });

    test("Feed encerra o estado de carregamento e mantém a descoberta acessível", async ({ page }) => {
      await page.goto("/feed", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "Produtos para descobrir" })).toBeVisible();
      await expect(page.getByRole("status", { name: "Carregando descobertas" })).toHaveCount(0, { timeout: 27_000 });
      await expect(page.locator("body")).toBeVisible();
    });

    test("Favoritos encerra a verificação de sessão em estado identificável", async ({ page }) => {
      await page.goto("/favorites", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "Seus favoritos" })).toBeVisible();
      await expect(page.getByRole("status", { name: "Verificando sua conta" })).toHaveCount(0, { timeout: 15_000 });
      await expect(page.getByRole("status", { name: "Carregando vídeos salvos" })).toHaveCount(0, { timeout: 15_000 });
      await expect(page.locator("body")).toBeVisible();
      const signedOut = page.getByRole("heading", { name: "Seus favoritos acompanham sua conta" });
      const sessionFailure = page.getByRole("heading", { name: "Não foi possível verificar sua conta" });
      await expect(signedOut.or(sessionFailure).or(page.getByRole("heading", { name: "Sua seleção começa aqui" })).first()).toBeVisible();
    });

    test("Perfil redireciona ou apresenta erro recuperável, sem spinner infinito", async ({ page }) => {
      await page.goto("/profile", { waitUntil: "domcontentloaded" });
      await expect.poll(async () => page.url().includes("/auth")
        || await page.getByRole("heading", { name: "Não foi possível verificar sua sessão" }).isVisible(),
      { timeout: 15_000 }).toBe(true);
    });




    test("Categorias encerra carregamento em lista, vazio ou erro", async ({ page }) => {
      await page.goto("/categories", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "Categorias" })).toBeVisible();
      await expect.poll(async () => {
        const loading = await page.getByRole("status", { name: "Carregando categorias" }).count();
        const error = await page.getByText(/Não foi possível carregar as categorias/).count();
        const empty = await page.getByRole("heading", { name: "Nenhuma categoria encontrada" }).count();
        const cards = await page.locator('a[href^="/category/"]').count();
        return loading === 0 && (error > 0 || empty > 0 || cards > 0);
      }, { timeout: 15_000 }).toBe(true);
    });

    test("Meus Cupons encerra carregamento em cupons, vazio ou erro", async ({ page }) => {
      await page.goto("/my-coupons", { waitUntil: "domcontentloaded" });
      await expect.poll(async () => {
        const loading = await page.getByRole("status", { name: "Carregando seus cupons" }).count();
        const ready = await page.getByRole("heading", { name: "Meus Cupons" }).count();
        const error = await page.getByRole("heading", { name: "Não foi possível carregar os cupons" }).count();
        return loading === 0 && (ready > 0 || error > 0);
      }, { timeout: 15_000 }).toBe(true);
    });

    test("Vídeos Ponte encerra carregamento em vídeos, vazio ou erro", async ({ page }) => {
      await page.goto("/bridge-videos", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "Vídeos Ponte" })).toBeVisible();
      await expect.poll(async () => {
        const loading = await page.getByRole("status", { name: "Carregando vídeos ponte" }).count();
        const empty = await page.getByText("Nenhum vídeo ponte ativo foi cadastrado.").count();
        const error = await page.getByText("Não foi possível carregar os vídeos ponte.").count();
        const content = await page.locator("main").locator("a, video, button").count();
        return loading === 0 && (empty > 0 || error > 0 || content > 0);
      }, { timeout: 15_000 }).toBe(true);
    });

    test("Detalhe de categoria encerra carregamento em conteúdo ou erro", async ({ page }) => {
      await page.goto("/category/rubi-qa-categoria-inexistente-20261229", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("status", { name: "Carregando categoria" })).toHaveCount(0, { timeout: 15_000 });
      await expect(page.locator("body")).toBeVisible();
    });

    test("Detalhe de produto encerra skeleton em conteúdo ou erro recuperável", async ({ page }) => {
      await page.goto("/product/rubi-qa-produto-inexistente-20261229", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("status", { name: "Carregando produto" })).toHaveCount(0, { timeout: 15_000 });
      await expect(page.locator("body")).toBeVisible();
    });

    test("RUBI Store encerra carregamento do catálogo em conteúdo, vazio ou erro", async ({ page }) => {
      await page.goto("/hub-shop", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("status", { name: "Carregando catálogo RUBI Store" })).toHaveCount(0, { timeout: 15_000 });
      await expect(page.locator("body")).toBeVisible();
    });


    test("Achadinhos encerra carregamento em produtos, vazio ou erro recuperável", async ({ page }) => {
      await page.goto("/deals", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("status", { name: "Carregando ofertas do catálogo" })).toHaveCount(0, { timeout: 15_000 });
      await expect(page.locator("body")).toBeVisible();
    });

    test("Ofertas encerra carregamento em conteúdo, vazio ou erro recuperável", async ({ page }) => {
      await page.goto("/offers", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("status", { name: "Carregando ofertas" })).toHaveCount(0, { timeout: 15_000 });
      await expect(page.locator("body")).toBeVisible();
    });

    test("Produto oficial encerra carregamento em produto não encontrado ou erro", async ({ page }) => {
      await page.goto("/hub-product/00000000-0000-4000-8000-000000000001", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("status", { name: "Carregando produto RUBI Store" })).toHaveCount(0, { timeout: 15_000 });
      await expect(page.locator("body")).toBeVisible();
    });

    test("Interesse recente encerra verificação de sessão e apresenta entrada ou estado final", async ({ page }) => {
      await page.goto("/trending", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("status", { name: "Verificando sua sessão" })).toHaveCount(0, { timeout: 15_000 });
      await expect(page.getByRole("status", { name: "Carregando seu interesse recente" })).toHaveCount(0, { timeout: 15_000 });
      await expect(page.locator("body")).toBeVisible();
    });


    test("Combo termina em conteúdo, vazio, inexistente ou erro recuperável", async ({ page }) => {
      await page.goto("/bundle/rubi-qa-combo-inexistente-20261229", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("status", { name: "Carregando combo" })).toHaveCount(0, { timeout: 15_000 });
      await expect(page.getByRole("main").last()).toBeVisible();
      await expect(page.getByRole("main").last().getByRole("heading").first()).toBeVisible();
    });

    test("Coleção termina em conteúdo, vazio, inexistente ou erro recuperável", async ({ page }) => {
      await page.goto("/collections/rubi-qa-colecao-inexistente-20261229", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("status", { name: "Carregando coleção" })).toHaveCount(0, { timeout: 15_000 });
      await expect(page.getByRole("main").last()).toBeVisible();
      await expect(page.getByRole("main").last().getByRole("heading").first()).toBeVisible();
    });

    test("Indicação termina em produto, indisponível ou erro com recuperação", async ({ page }) => {
      await page.goto("/r/00000000-0000-4000-8000-000000000001", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("status", { name: "Carregando indicação" })).toHaveCount(0, { timeout: 15_000 });
      await expect(page.getByRole("heading", { name: "RUBI · Produto indicado" })).toBeVisible();
      await expect(page.getByRole("heading", { name: /Não foi possível verificar esta indicação|Indicação indisponível/ }).first()).toBeVisible();
      await expect(page.getByText("A consulta não foi concluída; esta falha não está sendo tratada como indicação inexistente.")).toBeVisible();
    });

    test("Diretório de criadores termina em perfis, vazio ou erro recuperável", async ({ page }) => {
      await page.goto("/creators", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: /Você entende do seu nicho/ })).toBeVisible();
      await expect(page.getByRole("status", { name: "Carregando criadores" })).toHaveCount(0, { timeout: 15_000 });
      await expect.poll(async () => {
        return await page.getByRole("alert").count()
          + await page.getByText(/Novos criadores serão apresentados aqui/).count()
          + await page.locator("article h3").count();
      }, { timeout: 15_000 }).toBeGreaterThan(0);
    });

    test("Home mantém a experiência principal visível mesmo se a descoberta atrasar", async ({ page }) => {
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: /O futuro das ofertas começa com uma descoberta melhor/i })).toBeVisible();
      await expect(page.getByRole("status", { name: "Carregando oportunidades" })).toHaveCount(0, { timeout: 27_000 });
      await expect(page.locator("body")).toBeVisible();
    });
  });
}
