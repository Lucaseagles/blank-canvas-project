import { test, expect } from "@playwright/test";
import { browserTarget, RUBI_BROWSER_PATHS, sameOriginNavigation } from "./rubi-browser-e2e-config.mjs";

const origin = browserTarget(process.env.RUBI_BROWSER_TEST_URL || process.env.RUBI_STOREFRONT_URL);
test.use({ baseURL: origin, trace: "retain-on-failure" });

// Browser QA must never write telemetry to the connected Supabase project.
// Keep the application shell real, but stub this non-product analytics RPC.
test.beforeEach(async ({ page }) => {
  await page.route("**/rest/v1/rpc/track_event**", (route) =>
    route.fulfill({
      status: 200,
      headers: { "content-type": "application/json" },
      body: "null",
    }),
  );
});
const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1366, height: 768 },
];

const routes = [
  { id: "home", path: RUBI_BROWSER_PATHS.home, heading: /O futuro das ofertas começa com uma descoberta melhor/i },
  { id: "feed", path: RUBI_BROWSER_PATHS.feed, heading: /Produtos para descobrir/i },
  { id: "search", path: RUBI_BROWSER_PATHS.search, heading: /Encontre seu próximo achado/i },
  { id: "categories", path: RUBI_BROWSER_PATHS.categories, heading: /^Categorias$/i },
  { id: "offers", path: RUBI_BROWSER_PATHS.deals, heading: /^Ofertas$/i },
  { id: "products", path: "/products", heading: /^Achadinhos$/i },
];

for (const viewport of viewports) {
  test.describe(`RUBI navegação do consumidor — ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    for (const route of routes) {
      test(`abre ${route.id} e registra o custo de scripts`, async ({ page }) => {
        await page.goto(route.path, { waitUntil: "domcontentloaded" });
        await expect(page.getByRole("heading", { name: route.heading })).toBeVisible();
        if (route.id === "search") {
          await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached();
        }
        if (route.id === "categories") {
          await expect(page.locator('main[data-rubi-hydrated="true"]')).toBeAttached();
        }
        await expect(page.locator("body")).toBeVisible();
        if (viewport.name === "mobile") {
          const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
          expect(hasHorizontalOverflow, `${route.id} must not overflow horizontally on mobile`).toBe(false);
        }
        await page.waitForTimeout(500);
        const metrics = await page.evaluate(() => {
          const resources = performance.getEntriesByType("resource");
          const scripts = resources.filter((entry) => /\.m?js(?:$|[?#])/.test(entry.name));
          return {
            scriptRequests: scripts.length,
            scriptTransferBytes: scripts.reduce((total, entry) => total + (entry.transferSize || 0), 0),
            domContentLoadedMs: Math.round(performance.getEntriesByType("navigation")[0]?.domContentLoadedEventEnd || 0),
            firstContentfulPaintMs: Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime || 0),
            routeHydrationMs: Number(document.querySelector("[data-rubi-hydration-ms]")?.getAttribute("data-rubi-hydration-ms") || 0),
          };
        });
        console.log(`[RUBI_NAV_PERF] ${viewport.name} ${route.id} ${JSON.stringify(metrics)}`);
        expect(sameOriginNavigation(origin, page.url())).toBe(true);
        await page.screenshot({ path: `artifacts/rubi-nav-${route.id}-${viewport.name}.png`, fullPage: true });
      });
    }

    test("Categorias responde ao clique e à busca depois da hidratação", async ({ page }) => {
      await page.goto(RUBI_BROWSER_PATHS.categories, { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "Categorias", exact: true })).toBeVisible();
      await expect(page.locator('main[data-rubi-hydrated="true"]')).toBeAttached();
      const search = page.getByRole("textbox", { name: "Buscar categoria" });
      const sort = page.getByRole("button", { name: /Mais produtos/ });
      await expect(page.getByText(/\d+ de \d+ categorias/)).toBeVisible();
      await sort.click();
      await expect(sort).toHaveAttribute("aria-pressed", "true");
      await search.fill("categoria-inexistente-qa");
      await expect(page.getByRole("heading", { name: "Nenhuma categoria encontrada" })).toBeVisible();
      await page.getByRole("button", { name: "Limpar filtros" }).click();
      await expect(search).toHaveValue("");
    });


    test("Categorias mantém ativação acessível por teclado", async ({ page }) => {
      await page.goto(RUBI_BROWSER_PATHS.categories, { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "Categorias", exact: true })).toBeVisible();
      await expect(page.locator('main[data-rubi-hydrated="true"]')).toBeAttached();
      const sort = page.getByRole("button", { name: /Mais produtos/ });
      await sort.focus();
      await expect(sort).toBeFocused();
      await page.keyboard.press("Space");
      await expect(sort).toHaveAttribute("aria-pressed", "true");
    });

    test("Busca aceita consulta sem esperar personalização de sessão", async ({ page }) => {
      await page.goto(RUBI_BROWSER_PATHS.search, { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "Encontre seu próximo achado" })).toBeVisible();
      await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached();
      const search = page.getByRole("textbox", { name: "Buscar produtos e ofertas" });
      await search.fill("produto para teste");
      await page.getByRole("button", { name: "Buscar", exact: true }).click();
      await expect(search).toHaveValue("produto para teste");
      await expect(page.getByRole("combobox", { name: "Ordenar resultados" })).toBeVisible();
    });
  });
}

test("navegação SPA do início para busca não recarrega o documento", async ({ page }) => {
  await page.goto(RUBI_BROWSER_PATHS.home, { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: /O futuro das ofertas começa com uma descoberta melhor/i })).toBeVisible();
  // A navegação SPA é validada pelo URL, conteúdo de destino e ausência de novo document navigation.
  const initialNavigationCount = await page.evaluate(() => performance.getEntriesByType("navigation").length);
  await page.getByRole("link", { name: /Buscar produtos/i }).click();
  await expect(page).toHaveURL(/\/search(?:\?|$)/);
  await expect(page.getByRole("heading", { name: "Encontre seu próximo achado" })).toBeVisible();
  const finalNavigationCount = await page.evaluate(() => performance.getEntriesByType("navigation").length);
  expect(finalNavigationCount).toBe(initialNavigationCount);
});

for (const viewport of viewports) {
  test.describe(`Achadinhos SPA — ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test("clique em Achadinhos abre /products e revela o conteúdo", async ({ page }) => {
      await page.goto(RUBI_BROWSER_PATHS.home, { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: /O futuro das ofertas começa com uma descoberta melhor/i })).toBeVisible();
      await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached();
      const initialNavigationCount = await page.evaluate(() => performance.getEntriesByType("navigation").length);

      const menuTrigger = page.locator('button[aria-label="Abrir menu de navegação"]');
      await expect(menuTrigger).toBeVisible();
      await menuTrigger.click();
      // Radix marks the page behind its modal dialog aria-hidden; use the DOM locator
      // to keep verifying the trigger's expanded state while the dialog is open.
      await expect(menuTrigger).toHaveAttribute("aria-expanded", "true");
      const navigationMenu = page.getByRole("dialog", { name: "Navegação" });
      await expect(navigationMenu).toBeVisible();
      await navigationMenu.getByRole("link", { name: "Achadinhos", exact: true }).click();

      await expect(page).toHaveURL((url) => url.pathname === "/products");
      const catalog = page.locator('main[data-rubi-page="products"]');
      await expect(catalog).toBeVisible();
      await expect(catalog.getByRole("heading", { name: "Achadinhos", exact: true })).toBeVisible();
      await expect(page.locator("body")).toBeVisible();
      const finalNavigationCount = await page.evaluate(() => performance.getEntriesByType("navigation").length);
      expect(finalNavigationCount).toBe(initialNavigationCount);
      expect(sameOriginNavigation(origin, page.url())).toBe(true);
      await page.screenshot({ path: `artifacts/rubi-products-spa-${viewport.name}.png`, fullPage: true });
    });

    test("acesso direto e atualização de /products mantêm o catálogo visível", async ({ page }) => {
      await page.goto("/products", { waitUntil: "domcontentloaded" });
      await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached();
      const catalog = page.locator('main[data-rubi-page="products"]');
      await expect(catalog).toBeVisible();
      await expect(catalog.getByRole("heading", { name: "Achadinhos", exact: true })).toBeVisible();
      await expect(catalog).toHaveAttribute("aria-busy", "false");
      await page.reload({ waitUntil: "domcontentloaded" });
      await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached();
      await expect(catalog).toBeVisible();
      await expect(catalog.getByRole("heading", { name: "Achadinhos", exact: true })).toBeVisible();
      await expect(catalog).toHaveAttribute("aria-busy", "false");
      await page.goto("/products?max_price=0", { waitUntil: "domcontentloaded" });
      await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached();
      await expect(catalog).toHaveAttribute("aria-busy", "false");
      expect(sameOriginNavigation(origin, page.url())).toBe(true);
    });

    test("catálogo termina em produtos ou vazio após consulta bem-sucedida", async ({ page }) => {
      await page.goto("/products", { waitUntil: "domcontentloaded" });
      await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached();
      const catalog = page.locator('main[data-rubi-page="products"]');
      await expect(catalog).toBeVisible();
      await expect(catalog).toHaveAttribute("aria-busy", "false");
      const productCards = catalog.locator('a[href^="/product/"]').first();
      const emptyState = catalog.getByRole("heading", { name: "Nenhum produto encontrado" });
      await expect(productCards.or(emptyState)).toBeVisible({ timeout: 20000 });
      await expect(catalog.getByRole("alert")).toHaveCount(0);
    });


    test("aplicar filtro de categoria atualiza a consulta sem recarregar opções em duplicidade", async ({ page }) => {
      let categoryOptionsRequests = 0;
      const productResultRequests = [];
      await page.route("**/rest/v1/categories**", async (route) => {
        categoryOptionsRequests += 1;
        await route.fulfill({
          status: 200,
          headers: { "content-type": "application/json", "content-range": "*/1" },
          body: JSON.stringify([{ id: "qa-category", name: "Categoria QA" }]),
        });
      });
      await page.route("**/rest/v1/marketplaces**", (route) => route.fulfill({
        status: 200,
        headers: { "content-type": "application/json", "content-range": "*/1" },
        body: JSON.stringify([{ id: "qa-marketplace", name: "Marketplace QA" }]),
      }));
      await page.route("**/rest/v1/products**", async (route) => {
        const requestUrl = new URL(route.request().url());
        if ((requestUrl.searchParams.get("select") || "").startsWith("*")) {
          productResultRequests.push(requestUrl);
        }
        await route.fulfill({
          status: 200,
          headers: { "content-type": "application/json", "content-range": "*/0" },
          body: "[]",
        });
      });

      await page.goto("/products", { waitUntil: "domcontentloaded" });
      await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached();
      const catalog = page.locator('main[data-rubi-page="products"]');
      await expect(catalog).toHaveAttribute("aria-busy", "false");
      await page.getByRole("button", { name: /Filtros/ }).click();
      const dialog = page.getByRole("dialog", { name: "Filtros avançados" });
      await expect(dialog).toBeVisible();
      await dialog.locator('label[for="filter-qa-category"]').click();
      await expect(dialog.getByRole("button", { name: "Remover Categoria: Categoria QA" })).toBeVisible();
      const freeShippingSwitch = dialog.getByRole("switch", { name: "Frete grátis" });
      await freeShippingSwitch.click();
      await expect(freeShippingSwitch).toHaveAttribute("aria-checked", "true");
      const bestOfferSwitch = dialog.getByRole("switch", { name: "Apenas melhor oferta" });
      await bestOfferSwitch.click();
      await expect(bestOfferSwitch).toHaveAttribute("aria-checked", "true");
      await dialog.getByRole("button", { name: /Aplicar/ }).click();
      await expect(dialog).toHaveCount(0);
      await expect.poll(() => productResultRequests.length).toBeGreaterThan(1);
      expect(productResultRequests.at(-1).searchParams.get("category_id")).toBe("in.(qa-category)");
      expect(productResultRequests.at(-1).searchParams.get("free_shipping")).toBe("eq.true");
      expect(productResultRequests.at(-1).searchParams.get("is_best_offer")).toBe("eq.true");
      expect(categoryOptionsRequests).toBe(1);
      await expect(catalog.getByRole("heading", { name: "Nenhum produto encontrado" })).toBeVisible();
    });

    test("estado vazio aparece somente após consulta bem-sucedida sem produtos", async ({ page }) => {
      let resultQuery = null;
      await page.route("**/rest/v1/products**", (route) => {
        const requestUrl = new URL(route.request().url());
        if ((requestUrl.searchParams.get("select") || "").startsWith("*")) resultQuery = requestUrl;
        return route.fulfill({
        status: 200,
        headers: { "content-type": "application/json", "content-range": "*/0" },
        body: "[]",
      });
      });
      await page.goto("/products", { waitUntil: "domcontentloaded" });
      await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached();
      const catalog = page.locator('main[data-rubi-page="products"]');
      await expect(catalog).toHaveAttribute("aria-busy", "false");
      await expect(catalog.getByRole("heading", { name: "Nenhum produto encontrado" })).toBeVisible();
      await expect(catalog.getByRole("alert")).toHaveCount(0);
      expect(resultQuery?.searchParams.has("current_price")).toBe(false);
    });

    test("erro de consulta apresenta alerta e permite tentar novamente", async ({ page }) => {
      let productRequestCount = 0;
      await page.route("**/rest/v1/products**", async (route) => {
        productRequestCount += 1;
        await route.fulfill({
          status: 503,
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ code: "QA_SIMULATED_ERROR", message: "Falha de consulta simulada para homologação" }),
        });
      });
      await page.goto("/products", { waitUntil: "domcontentloaded" });
      await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached();
      const catalog = page.locator('main[data-rubi-page="products"]');
      const queryError = catalog.getByRole("alert");
      await expect(catalog).toHaveAttribute("aria-busy", "false");
      await expect(queryError).toContainText("Não foi possível carregar os produtos");
      await expect(queryError.getByRole("button", { name: "Tentar novamente" })).toBeVisible();
      const requestsBeforeRetry = productRequestCount;
      await queryError.getByRole("button", { name: "Tentar novamente" }).click();
      await expect.poll(() => productRequestCount).toBeGreaterThan(requestsBeforeRetry);
      await expect(queryError).toContainText("Não foi possível carregar os produtos");
      await expect(catalog.getByRole("heading", { name: "Nenhum produto encontrado" })).toHaveCount(0);
    });
  });
}
