import { test, expect } from "@playwright/test";

const profiles = [
  { key: "CONSUMER", path: "/feed", heading: /FEED DE DESCOBERTA/i, proof: "consumer" },
  { key: "MERCHANT", path: "/wholesale", heading: /Abasteça seu negócio/i, proof: "merchant" },
  { key: "PARTNER", path: "/partner/portal", heading: /Seu portal de parceiros/i, proof: "partner" },
  { key: "MASTER", path: "/admin", heading: null, proof: "master" },
];
const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1366, height: 768 },
];

const scrubSensitive = (value) => value.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[EMAIL]");

async function assertPremiumResponsiveShell(page, surface) {
  // The root shell publishes this marker only after its hydration effect runs.
  await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached({ timeout: 15000 });
  const metrics = await page.evaluate(() => {
    const root = document.documentElement;
    const main = document.querySelector("main");
    const rect = main?.getBoundingClientRect();
    const styles = getComputedStyle(root);
    return {
      darkTheme: root.classList.contains("dark"),
      backgroundToken: styles.getPropertyValue("--background").trim(),
      foregroundToken: styles.getPropertyValue("--foreground").trim(),
      primaryToken: styles.getPropertyValue("--primary").trim(),
      viewportWidth: window.innerWidth,
      documentWidth: root.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      mainLeft: rect?.left ?? null,
      mainRight: rect?.right ?? null,
    };
  });
  expect(metrics.darkTheme, `${surface}: premium dark theme must remain active`).toBe(true);
  expect(metrics.backgroundToken, `${surface}: background design token`).not.toBe("");
  expect(metrics.foregroundToken, `${surface}: foreground design token`).not.toBe("");
  expect(metrics.primaryToken, `${surface}: primary brand token`).not.toBe("");
  expect(metrics.documentWidth, `${surface}: document must not overflow horizontally`).toBeLessThanOrEqual(metrics.viewportWidth + 2);
  expect(metrics.bodyWidth, `${surface}: body must not overflow horizontally`).toBeLessThanOrEqual(metrics.viewportWidth + 2);
  expect(metrics.mainLeft, `${surface}: main content left edge`).toBeGreaterThanOrEqual(-2);
  expect(metrics.mainRight, `${surface}: main content right edge`).toBeLessThanOrEqual(metrics.viewportWidth + 2);
  await expect(page.locator("main").first(), `${surface}: main content must render`).toBeVisible();
}
async function signIn(page, key, path, expectedPath = path) {
  const browserDiagnostics = { pageErrors: [], failedRequests: [], consoleErrors: [], httpErrors: [], authRequests: [], authResponses: [] };
  page.on("pageerror", (error) => browserDiagnostics.pageErrors.push(error.message));
  page.on("request", (request) => {
    const requestUrl = new URL(request.url());
    if (requestUrl.pathname.startsWith("/auth/v1/")) browserDiagnostics.authRequests.push({ method: request.method(), path: requestUrl.pathname });
  });
  page.on("response", async (response) => {
    const request = response.request();
    const responseUrl = new URL(response.url());
    if (responseUrl.pathname.startsWith("/auth/v1/")) {
      browserDiagnostics.authResponses.push({ status: response.status(), method: request.method(), path: responseUrl.pathname });
    }
    if (response.status() < 400) return;
    let body = "";
    try {
      body = (await response.text()).slice(0, 500);
    } catch {
      body = "response body unavailable";
    }
    const url = new URL(response.url());
    browserDiagnostics.httpErrors.push({
      status: response.status(),
      method: request.method(),
      url: `${url.origin}${url.pathname}`,
      body: scrubSensitive(body),
    });
  });
  page.on("console", (message) => {
    if (message.type() === "error") browserDiagnostics.consoleErrors.push(message.text());
  });
  page.on("requestfailed", (request) => {
    const url = new URL(request.url());
    browserDiagnostics.failedRequests.push(`${request.method()} ${url.origin}${url.pathname}: ${request.failure()?.errorText ?? "request failed"}`);
  });
  const email = process.env[`RUBI_QA_${key}_EMAIL`];
  const password = process.env[`RUBI_QA_${key}_PASSWORD`];
  if (!email || !password) throw new Error(`Missing ephemeral credentials for ${key}.`);
  await page.goto(`/auth?returnTo=${encodeURIComponent(path)}`);
  // Wait for React hydration before interacting with the server-rendered login form.
  await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached({ timeout: 20000 });
  // Scope controls to the authentication form; the footer also contains an email input.
  const loginForm = page.locator("form").filter({ has: page.locator('input[type="password"]') });
  await expect(loginForm).toHaveCount(1);
  const emailInput = loginForm.locator('input[type="email"]');
  await expect(emailInput).toBeVisible();
  await emailInput.fill(email);
  await loginForm.locator('input[type="password"]').fill(password);
  // Submit semantically; consumer and operator journeys use different visible labels.
  await loginForm.locator('button[type="submit"]').click();

  // Wait for either the expected route or a visible auth error in one bounded poll.
  // This avoids a sequential toast delay and leaves no competing promise running.
  try {
    await page.waitForFunction(
      ({ expectedPath }) => {
        const authError = document.querySelector('[data-sonner-toast][data-type="error"]');
        return window.location.pathname === expectedPath || Boolean(authError);
      },
      { expectedPath },
      { timeout: 30000 },
    );
  } catch (error) {
    const diagnostic = await page.evaluate(() => ({
      pathname: window.location.pathname,
      title: document.title,
      bodyText: (document.body?.innerText ?? "").slice(0, 2500),
      toasts: Array.from(document.querySelectorAll("[data-sonner-toast]")).map((toast) => ({
        type: toast.getAttribute("data-type"),
        text: (toast.textContent ?? "").slice(0, 500),
      })),
      loginButton: (() => {
        const button = Array.from(document.querySelectorAll("button")).find((item) => /Entrar na RUBI|Engajar Sistema|Autenticando/i.test(item.innerText));
        return button ? { text: button.innerText, disabled: button.disabled } : null;
      })(),
    }));
    const scrub = (value) => value.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[EMAIL]");
    throw new Error(`Authentication wait timed out for ${key}. Browser state: ${scrubSensitive(JSON.stringify(diagnostic))}. Runtime diagnostics: ${scrubSensitive(JSON.stringify(browserDiagnostics))}. Original: ${error.message}`);
  }

  if (page.url() && new URL(page.url()).pathname !== expectedPath) {
    const feedbackText = (
      await page.locator('[data-sonner-toast][data-type="error"]').first().innerText()
    ).trim();
    throw new Error(`Authentication rejected for ${key}: ${feedbackText || "unspecified authentication error"}. Runtime diagnostics: ${scrubSensitive(JSON.stringify(browserDiagnostics))}`);
  }
  await assertPremiumResponsiveShell(page, `authenticated ${key} journey`);
}


async function switchProfileInPlace(page, key) {
  const email = process.env[`RUBI_QA_${key}_EMAIL`];
  const password = process.env[`RUBI_QA_${key}_PASSWORD`];
  if (!email || !password) throw new Error(`Missing ephemeral credentials for in-place ${key} switch.`);
  return page.evaluate(async ({ email, password }) => {
    const { supabase } = await import("/src/integrations/supabase/client.ts");
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) throw new Error("Could not end the previous isolated test session.");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) throw new Error("Could not authenticate the next isolated test profile.");
    return data.user.id;
  }, { email, password });
}

for (const viewport of viewports) {
  test.describe(`RUBI authenticated profiles — ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    for (const profile of profiles) {
      test(`${profile.key} authenticates and reaches its protected journey`, async ({ page }) => {
        await signIn(page, profile.key, profile.path);
        if (profile.heading) await expect(page.getByRole("heading", { name: profile.heading }).first()).toBeVisible();
        if (profile.proof === "consumer") {
          // The video tab must remain useful with either published clips or an
          // explicitly labeled editorial preview; a backend error is never a valid empty state.
          await page.goto("/videos");
          await expect(page.getByRole("heading", { name: "Não foi possível carregar o feed" })).toHaveCount(0);
          const demoShelf = page.locator('section[aria-label="Exemplos de vídeos demonstrativos"]');
          const publishedClip = page.locator('[id].snap-start').first();
          // Wait for the asynchronous feed request to settle into either a
          // published clip or the editorial demo shelf before branching.
          try {
            await expect(demoShelf.or(publishedClip)).toBeVisible({ timeout: 25000 });
          } catch (error) {
            const videoPageState = await page.evaluate(() => ({
              pathname: window.location.pathname,
              title: document.title,
              bodyText: (document.body?.innerText ?? "").slice(0, 3500),
              headings: Array.from(document.querySelectorAll("h1,h2,h3")).map(node => node.textContent?.trim()).filter(Boolean),
              demoShelfCount: document.querySelectorAll('section[aria-label="Exemplos de vídeos demonstrativos"]').length,
              clipCount: document.querySelectorAll("[id].snap-start").length,
            }));
            throw new Error("Consumer video route rendered neither published clips nor the explicit demo shelf. State: " + JSON.stringify(videoPageState) + ". Original: " + error.message);
          }
          if (await demoShelf.isVisible()) {
            await expect(demoShelf.getByRole("heading", { name: "Conheça os formatos que farão parte do RUBI Vídeos" })).toBeVisible();
            await expect(demoShelf.locator("article")).toHaveCount(3);
            await expect(demoShelf.getByText("DEMONSTRAÇÃO · VÍDEOS NÃO PUBLICADOS")).toBeVisible();
          } else {
            await expect(publishedClip).toBeVisible();
          }
        }
        if (profile.proof === "merchant") {
          await expect(page.getByText("Catálogo em preparação")).toBeVisible();
          await expect(page.getByText(/Entre na sua conta e solicite aprovação como lojista/i)).toHaveCount(0);
        }
        if (profile.proof === "partner") {
          await expect(page.getByText(/^Bem-vindo, RUBI QA Parceiro\. \d+ produtos autorizados\.$/)).toBeVisible();
          await expect(page.getByText(/Cadastro em análise/i)).toHaveCount(0);
        }
        if (profile.proof === "master") {
          await expect(page.getByText("Verificando acesso seguro...")).toHaveCount(0);
          await expect(page).toHaveURL((url) => /^\/admin(?:\/|$)/.test(url.pathname));
        }
      });
    }

    test("MASTER sees the premium evidence state and accessible editorial progress", async ({ page }) => {
      const runtimeErrors = [];
      page.on("pageerror", (error) => runtimeErrors.push(error.message));
      await signIn(page, "MASTER", "/admin");
      await page.goto("/admin/hub-catalog");
      await expect(page.getByRole("heading", { name: "Movimentos comerciais por produto" })).toBeVisible();
      const productTitle = process.env.RUBI_QA_AUDIENCE_REVIEW_PRODUCT_TITLE;
      const movementName = process.env.RUBI_QA_AUDIENCE_REVIEW_MOVEMENT_NAME;
      if (!productTitle || !movementName) throw new Error("Missing disposable evidence fixture labels.");
      await page.getByRole("region", { name: "RUBI Movement Engine" }).getByLabel("Produto").selectOption({ label: productTitle });
      const movement = page.getByRole("button", { name: movementName, exact: false });
      await expect(movement).toBeVisible();
      await movement.click();
      await expect(page.getByRole("heading", { name: "Declaração registrada · revisão pendente" })).toBeVisible();
      await expect(page.getByRole("progressbar", { name: "Progresso do checklist editorial" })).toBeVisible();
      await expect(page.getByText(/Isto não valida o mercado nem autoriza campanha/)).toBeVisible();
      expect(runtimeErrors).toEqual([]);
    });

    test("authenticated non-owner cannot enter the Master dashboard", async ({ page }) => {
      await signIn(page, "CONSUMER", "/admin", "/");
      await expect(page.getByText("Verificando acesso seguro...")).toHaveCount(0);
    });
  });
}


// Real admin CRUD journey against the disposable local Supabase catalog.
test("MASTER creates, publishes, edits and unpublishes a product visible in the consumer store", async ({ page, browser }) => {
  const unique = Date.now();
  const title = `RUBI QA Catalog CRUD ${unique}`;
  const editedDescription = `Descrição atualizada pelo E2E local ${unique}`;
  const supplierId = process.env.RUBI_QA_CATALOG_SUPPLIER_ID;
  const supplierName = process.env.RUBI_QA_CATALOG_SUPPLIER_NAME;
  if (!supplierId || !supplierName) throw new Error("Missing disposable catalog supplier fixture.");

  const catalogDiagnostics = { pageErrors: [], failedResponses: [] };
  page.on("pageerror", error => catalogDiagnostics.pageErrors.push(error.message));
  page.on("response", async response => {
    if (response.status() < 400) return;
    let body = "";
    try { body = (await response.text()).slice(0, 800); } catch { body = "response body unavailable"; }
    const url = new URL(response.url());
    catalogDiagnostics.failedResponses.push({ status: response.status(), method: response.request().method(), path: url.pathname, body });
  });

  await signIn(page, "MASTER", "/admin");
  await page.goto("/admin/hub-catalog");
  await assertPremiumResponsiveShell(page, "Master supplier catalog");
  await expect(page.getByRole("heading", { name: "Catálogo & fornecedores" })).toBeVisible();

  const catalogLoadError = page.getByRole("alert").filter({ hasText: "Não foi possível carregar o catálogo." });
  if (await catalogLoadError.isVisible().catch(() => false)) {
    throw new Error("Admin catalog query failed before product form rendered. " + JSON.stringify({
      alert: await catalogLoadError.innerText(),
      diagnostics: catalogDiagnostics,
      page: (await page.locator("body").innerText()).slice(0, 1800),
    }));
  }

  const productForm = page.locator("form").filter({
    has: page.getByRole("heading", { name: "Cadastrar produto" }),
  });
  await expect(productForm).toBeVisible();
  const supplierSelect = productForm.locator("select").first();
  await expect(supplierSelect).toBeVisible();
  await expect(supplierSelect.locator("option").filter({ hasText: supplierName })).toHaveCount(1);
  await supplierSelect.selectOption(supplierId);
  await expect(supplierSelect).toHaveValue(supplierId);
  await page.getByLabel("Nome do produto", { exact: true }).fill(title);
  await page.getByLabel("SKU", { exact: true }).fill(`RUBI-QA-${unique}`);
  await page.getByLabel("Categoria", { exact: true }).fill("QA local");
  await page.getByLabel("Preço consumidor (R$)", { exact: true }).fill("19.90");
  await page.getByLabel("Custo fornecedor (R$)", { exact: true }).fill("8.00");
  await page.getByLabel("URL HTTPS do checkout oficial", { exact: true }).fill("https://checkout.example.test/qa-no-payment");
  await page.getByLabel(/Confirmei manualmente que este link pertence ao fornecedor/).check();
  await page.getByLabel("Publicar produto (exige checkout oficial validado)").check();
  await page.getByRole("button", { name: "Cadastrar produto", exact: true }).click();

  const createdRow = page.locator("div.rounded-xl.border").filter({ hasText: title }).last();
  await expect(createdRow).toContainText("Publicado", { timeout: 30000 });
  await page.goto("/hub-shop");
  await expect(page.getByText(title, { exact: true }).first()).toBeVisible({ timeout: 30000 });

  // Prove the same admin-published Hub offer is discoverable through consumer search.
  await page.goto(`/search?q=${encodeURIComponent(title)}`);
  const hubSearchResults = page.getByRole("region", { name: "Resultados da RUBI Store" });
  await expect(hubSearchResults).toBeVisible({ timeout: 30000 });
  const searchedOffer = hubSearchResults.locator("a").filter({ hasText: title }).first();
  await expect(searchedOffer).toBeVisible();
  const offerHref = await searchedOffer.getAttribute("href");
  expect(offerHref?.startsWith("/hub-product/")).toBe(true);
  expect(offerHref?.split("/")).toHaveLength(3);
  await searchedOffer.click();
  await expect(page).toHaveURL(new RegExp("/hub-product/" + offerHref.split("/").at(-1) + "$"));

  // Validate Hub favorites and browsing history with an isolated consumer session.
  // The disposable product is still published here; the Master session remains untouched.
  const hubProductId = offerHref.split("/").at(-1);
  const consumerContext = await browser.newContext({
    baseURL: "http://127.0.0.1:4173",
    viewport: { width: 390, height: 844 },
  });
  const consumerPage = await consumerContext.newPage();
  try {
    await signIn(consumerPage, "CONSUMER", `/hub-product/${hubProductId}`);
    await expect(consumerPage.getByLabel("Apresentação do produto").getByRole("heading", { name: title, exact: true })).toBeVisible();

    // Consumer-first pre-checkout: clear product/price/fulfillment/payment boundaries,
    // without requiring a RUBI account or claiming the supplier has been paid.
    const precheckout = consumerPage.locator("#rubi-purchase");
    await precheckout.scrollIntoViewIfNeeded();
    await expect(precheckout.getByRole("heading", { name: "Pré-compra RUBI · Pagamento no fornecedor" })).toBeVisible();
    await expect(precheckout.getByRole("heading", { name: "O que conferir antes de finalizar" })).toBeVisible();
    await expect(precheckout.getByText(/preço informado no catálogo RUBI/)).toBeVisible();
    await expect(precheckout.getByText(/vendedor, estoque, frete, prazo, cupons e condições de entrega/)).toBeVisible();
    await expect(precheckout.getByText(/dados de pagamento somente na página oficial do fornecedor/)).toBeVisible();
    await expect(precheckout.getByRole("button", { name: /Continuar para finalizar no fornecedor/ })).toBeEnabled();

    const addFavorite = consumerPage.getByRole("button", { name: "Adicionar aos favoritos", exact: true });
    await expect(addFavorite).toBeVisible();
    await addFavorite.click();
    await expect(consumerPage.getByRole("button", { name: "Remover dos favoritos", exact: true })).toBeVisible();

    await consumerPage.goto("/favorites");
    await expect(consumerPage.getByRole("link", { name: new RegExp(title) })).toBeVisible({ timeout: 20000 });
    await consumerPage.reload();
    await expect(consumerPage.getByRole("link", { name: new RegExp(title) })).toBeVisible({ timeout: 20000 });

    // Exercise direct removal from the favorites list, then restore the favorite
    // so the original detail-page removal scenario remains independently testable.
    const removeFromFavoritesList = consumerPage.getByRole("button", {
      name: `Remover ${title} dos favoritos`,
      exact: true,
    });
    await expect(removeFromFavoritesList).toBeVisible();
    await removeFromFavoritesList.click();
    await expect(consumerPage.getByRole("link", { name: new RegExp(title) })).toHaveCount(0, { timeout: 20000 });

    await consumerPage.goto(`/hub-product/${hubProductId}`);
    await expect(consumerPage.getByRole("button", { name: "Adicionar aos favoritos", exact: true })).toBeVisible();
    await consumerPage.getByRole("button", { name: "Adicionar aos favoritos", exact: true }).click();
    await expect(consumerPage.getByRole("button", { name: "Remover dos favoritos", exact: true })).toBeVisible();

    await consumerPage.goto(`/hub-product/${hubProductId}`);
    await expect(consumerPage.getByRole("button", { name: "Remover dos favoritos", exact: true })).toBeVisible();
    await consumerPage.getByRole("button", { name: "Remover dos favoritos", exact: true }).click();
    await expect(consumerPage.getByRole("button", { name: "Adicionar aos favoritos", exact: true })).toBeVisible();
    await consumerPage.goto("/favorites");
    await expect(consumerPage.getByText(title, { exact: true })).toHaveCount(0);

    // Opening the Hub detail emits product_offer_viewed; the consumer history must persist it.
    await consumerPage.goto(`/hub-product/${hubProductId}`);
    await expect(consumerPage.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await consumerPage.goto("/history");
    const historyLink = consumerPage.getByRole("link", { name: new RegExp(title) });
    const historyCard = historyLink.locator("xpath=..");
    await expect(historyCard).toBeVisible({ timeout: 20000 });

    // The Home shelf must never reuse account A's cached history after a profile switch.
    await consumerPage.goto("/");
    const consumerRecentShelf = consumerPage.locator('section[aria-labelledby="continue-browsing-title"]');
    await expect(consumerRecentShelf.getByText(title, { exact: true })).toBeVisible({ timeout: 20000 });

    // Change identities through the same Supabase singleton without a document reload.
    // This preserves the mounted React tree and QueryClient, exercising the real cache boundary.
    const merchantUserId = process.env.RUBI_QA_MERCHANT_USER_ID;
    if (!merchantUserId) throw new Error("Missing isolated merchant user id for history cache isolation.");
    const merchantHistoryResponse = consumerPage.waitForResponse(response => {
      const url = new URL(response.url());
      return url.pathname.endsWith("/rest/v1/analytics_events") && url.searchParams.get("user_id") === `eq.${merchantUserId}`;
    }, { timeout: 20000 });
    const switchedMerchantUserId = await switchProfileInPlace(consumerPage, "MERCHANT");
    expect(switchedMerchantUserId).toBe(merchantUserId);
    await merchantHistoryResponse;
    await expect(consumerPage).toHaveURL(url => new URL(url).pathname === "/");
    const merchantRecentShelf = consumerPage.locator('section[aria-labelledby="continue-browsing-title"]');
    await expect(merchantRecentShelf.getByText(title, { exact: true })).toHaveCount(0);

    // Return to account A in the same SPA and prove its own history remains independently available.
    const consumerUserId = process.env.RUBI_QA_CONSUMER_USER_ID;
    if (!consumerUserId) throw new Error("Missing isolated consumer user id for history cache isolation.");
    const consumerHistoryResponse = consumerPage.waitForResponse(response => {
      const url = new URL(response.url());
      return url.pathname.endsWith("/rest/v1/analytics_events") && url.searchParams.get("user_id") === `eq.${consumerUserId}`;
    }, { timeout: 20000 });
    const switchedConsumerUserId = await switchProfileInPlace(consumerPage, "CONSUMER");
    expect(switchedConsumerUserId).toBe(consumerUserId);
    await consumerHistoryResponse;
    const restoredConsumerRecentShelf = consumerPage.locator('section[aria-labelledby="continue-browsing-title"]');
    await expect(restoredConsumerRecentShelf.getByText(title, { exact: true })).toBeVisible({ timeout: 20000 });
    await consumerPage.goto("/history");
    const historyLinkAfterSwitch = consumerPage.getByRole("link", { name: new RegExp(title) });
    const historyCardAfterSwitch = historyLinkAfterSwitch.locator("xpath=..");
    await expect(historyCardAfterSwitch).toBeVisible({ timeout: 20000 });

    await historyCardAfterSwitch.getByRole("button", { name: `Remover ${title} do histórico` }).click();
    await expect(consumerPage.getByText(title, { exact: true })).toHaveCount(0);
    await consumerPage.reload();
    await expect(consumerPage.getByText(title, { exact: true })).toHaveCount(0);
  } finally {
    await consumerContext.close();
  }

  await page.goto("/admin/hub-catalog");
  const productRow = page.locator("div.rounded-xl.border").filter({ hasText: title }).last();
  await expect(productRow).toBeVisible();
  await productRow.getByRole("button", { name: "Editar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Editar produto" })).toBeVisible();
  await page.getByLabel("Descrição", { exact: true }).fill(editedDescription);
  await page.getByRole("button", { name: "Salvar alterações", exact: true }).click();
  await expect(page.locator("div.rounded-xl.border").filter({ hasText: title }).last()).toContainText("Publicado", { timeout: 30000 });

  await page.locator("div.rounded-xl.border").filter({ hasText: title }).last()
    .getByRole("button", { name: "Editar", exact: true }).click();
  await expect(page.getByLabel("Descrição", { exact: true })).toHaveValue(editedDescription);
  await page.getByLabel("Publicar produto (exige checkout oficial validado)").uncheck();
  await page.getByRole("button", { name: "Salvar alterações", exact: true }).click();
  await expect(page.locator("div.rounded-xl.border").filter({ hasText: title }).last()).toContainText("Rascunho", { timeout: 30000 });

  await page.goto("/hub-shop");
  await expect(page.getByText(title, { exact: true })).toHaveCount(0);
});

// Real local email-confirmation round trip: signup -> Mailpit message -> Supabase
// verification link -> /auth callback -> authenticated server-side first-touch binding.
test("email confirmation preserves partner_ref and installs first-touch acquisition", async ({ page }) => {
  const code = process.env.RUBI_QA_PARTNER_REFERRAL_CODE;
  const productId = process.env.RUBI_QA_APPROVED_STORY_PRODUCT_ID;
  if (!productId) throw new Error("Missing isolated partner product fixture.");
  const productPath = `/hub-product/${productId}`;
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!code || !supabaseUrl || !serviceKey) throw new Error("Missing isolated partner/email QA configuration.");

  const email = `rubi-confirm-${Date.now()}@example.test`;
  const password = `Rubi-QA-${Date.now()}-Aa9!`;
  await page.goto(`/register?partner_ref=${encodeURIComponent(code)}&returnTo=${encodeURIComponent(productPath)}`);
  await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached({ timeout: 20000 });
  await expect(page.getByText(/Você chegou por um convite de parceiro/)).toBeVisible();
  const registrationForm = page.locator("form").filter({ has: page.locator('input[type="password"]') });
  await expect(registrationForm).toHaveCount(1);
  const displayNameInput = registrationForm.locator('input[type="text"]');
  const emailInput = registrationForm.locator('input[type="email"]');
  const passwordInput = registrationForm.locator('input[type="password"]');
  await displayNameInput.fill("RUBI Email Confirmation QA");
  await emailInput.fill(email);
  await passwordInput.fill(password);
  // Verify the form's own controlled inputs before submission; ignore the footer newsletter.
  await expect.poll(() => registrationForm.locator("input").evaluateAll(inputs => inputs.map(input => input.value)), { timeout: 10000 }).toEqual(["RUBI Email Confirmation QA", email, password]);
  const authSignupResponses = [];
  const authSignupRequests = [];
  const pageErrors = [];
  const consoleErrors = [];
  page.on("request", request => {
    if (request.url().includes("/auth/v1/signup")) authSignupRequests.push({ method: request.method(), url: request.url() });
  });
  page.on("response", response => {
    if (response.url().includes("/auth/v1/signup")) authSignupResponses.push({ status: response.status(), url: response.url() });
  });
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
  await registrationForm.locator('button[type="submit"]').click();
  // Signup must return to /auth with the original partner context before the
  // out-of-band confirmation email is checked in. Capture form/browser state
  // so native validation or a rejected auth request cannot masquerade as a hang.
  await expect.poll(async () => {
    const state = await page.evaluate(() => {
      const form = document.querySelector("form");
      const submit = form?.querySelector('button[type="submit"]');
      return {
        url: window.location.href,
        text: document.body.innerText.slice(-1800),
        valid: form?.checkValidity(),
        invalid: [...(form?.querySelectorAll(":invalid") || [])].map(el => ({ name: el.getAttribute("name"), type: el.getAttribute("type"), value: el.value, message: el.validationMessage })),
        disabled: submit?.disabled,
      };
    });
    const current = new URL(state.url);
    if (current.pathname === "/auth" && current.searchParams.get("partner_ref") === code && current.searchParams.get("returnTo") === productPath) return "redirected";
    const diagnostic = JSON.stringify({ ...state, requests: authSignupRequests, responses: authSignupResponses, pageErrors, consoleErrors });
    if (authSignupResponses.some(item => item.status >= 400)) return `signup HTTP error: ${diagnostic}`;
    if (pageErrors.length) return `browser error: ${diagnostic}`;
    if (state.text.match(/Falha no registro|User already registered|Email rate limit exceeded|Password should/i)) return `signup rejected: ${diagnostic}`;
    return `signup did not redirect: ${diagnostic}`;
  }, { timeout: 20000, intervals: [250, 500, 1000] }).toBe("redirected");

  const mailpit = process.env.RUBI_LOCAL_MAILPIT_URL || "http://127.0.0.1:54324/api/v1";
  let messageId = null;
  await expect.poll(async () => {
    const response = await fetch(`${mailpit}/messages?limit=50`);
    if (!response.ok) return false;
    const payload = await response.json();
    const message = (payload.messages || []).find(item =>
      (item.To || []).some(recipient => String(recipient.Address || "").toLowerCase() === email.toLowerCase())
    );
    messageId = message?.ID || null;
    return Boolean(messageId);
  }, { timeout: 30000, intervals: [500, 1000, 1500] }).toBe(true);

  const messageResponse = await fetch(`${mailpit}/message/${encodeURIComponent(messageId)}`);
  if (!messageResponse.ok) throw new Error("Mailpit could not return the isolated confirmation message.");
  const message = await messageResponse.json();
  const body = [message.HTML || "", message.Text || ""].join("\n");
  const candidates = [...body.matchAll(/https?:\/\/[^\s"'<>]+/g)].map(match => match[0].replace(/&amp;/g, "&"));
  const confirmationUrl = candidates.find(value => value.includes("/auth/v1/verify") && value.includes("type=signup"));
  if (!confirmationUrl) throw new Error("Signup email did not contain a Supabase signup confirmation link.");

  await page.goto(confirmationUrl);
  await expect.poll(() => {
    const current = new URL(page.url());
    return current.pathname === "/auth" && current.searchParams.get("partner_ref") === code && current.searchParams.get("returnTo") === productPath;
  }, { timeout: 30000, intervals: [250, 500, 1000] }).toBe(true);

  let session = null;
  await expect.poll(async () => {
    session = await page.evaluate(() => {
      const key = Object.keys(localStorage).find(name => name.endsWith("-auth-token"));
      if (!key) return null;
      try { return JSON.parse(localStorage.getItem(key) || "null"); } catch { return null; }
    });
    return Boolean(session?.access_token && session?.user?.id);
  }, { timeout: 15000, intervals: [250, 500, 1000] }).toBe(true);
  const accessToken = session.access_token;
  const customerId = session.user.id;

  const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
  const linkResponse = await fetch(
    `${supabaseUrl}/rest/v1/hub_partner_referral_links?code=eq.${encodeURIComponent(code)}&select=id`,
    { headers }
  );
  if (!linkResponse.ok) throw new Error("Could not verify the isolated partner referral link.");
  const links = await linkResponse.json();
  if (!links.length) throw new Error("The partner referral link disappeared during email confirmation.");
  const referralLinkId = links[0].id;

  await expect.poll(async () => {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/hub_partner_customer_acquisitions?referral_link_id=eq.${referralLinkId}&customer_user_id=eq.${customerId}&select=customer_user_id&limit=10`,
      { headers }
    );
    if (!response.ok) return false;
    const rows = await response.json();
    return rows.length === 1 && rows[0].customer_user_id === customerId;
  }, { timeout: 30000, intervals: [500, 1000, 1500] }).toBe(true);
  // Complete the new consumer onboarding and prove the original RUBI Store product is restored.
  await expect(page).toHaveURL(url =>
    url.pathname === "/onboarding" &&
    url.searchParams.get("audience") === "consumer" &&
    url.searchParams.get("returnTo") === productPath,
  { timeout: 30000 });
  await expect(page.getByRole("heading", { name: /Descubra mais\. Encontre melhor\./i })).toBeVisible();
  await page.getByPlaceholder("Como podemos chamar você?").fill("RUBI Partner Return QA");
  await page.getByRole("button", { name: "Continuar com meu perfil" }).click();
  await expect(page).toHaveURL(url => url.pathname === productPath, { timeout: 30000 });
  await expect(page.locator("body")).not.toContainText(/Página não encontrada|Page not found/i);

});

// Complete fresh-consumer journey: signup -> confirmation email -> onboarding
// -> persisted consumer profile -> Feed -> a separate password login.
test("new consumer confirms email, completes onboarding and returns to Feed on next login", async ({ page }) => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) throw new Error("Missing isolated Supabase service configuration.");

  const unique = Date.now();
  const email = `rubi-consumer-${unique}@example.test`;
  const password = `Rubi-QA-${unique}-Aa9!`;
  const displayName = `RUBI Consumer Fresh Signup QA ${unique}`;
  const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };

  await page.goto("/register?audience=consumer&returnTo=%2Ffeed");
  await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached({ timeout: 20000 });
  const registrationForm = page.locator("form").filter({ has: page.locator('input[type="password"]') });
  await expect(registrationForm).toHaveCount(1);
  await registrationForm.locator('input[type="text"]').fill(displayName);
  await registrationForm.locator('input[type="email"]').fill(email);
  await registrationForm.locator('input[type="password"]').fill(password);
  await registrationForm.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/auth\?/, { timeout: 20000 });
  await expect(page).toHaveURL(url => url.searchParams.get("audience") === "consumer" && url.searchParams.get("returnTo") === "/feed");

  const mailpit = process.env.RUBI_LOCAL_MAILPIT_URL || "http://127.0.0.1:54324/api/v1";
  let messageId = null;
  await expect.poll(async () => {
    const response = await fetch(`${mailpit}/messages?limit=50`);
    if (!response.ok) return false;
    const payload = await response.json();
    const message = (payload.messages || []).find(item =>
      (item.To || []).some(recipient => String(recipient.Address || "").toLowerCase() === email.toLowerCase())
    );
    messageId = message?.ID || null;
    return Boolean(messageId);
  }, { timeout: 30000, intervals: [500, 1000, 1500] }).toBe(true);

  const messageResponse = await fetch(`${mailpit}/message/${encodeURIComponent(messageId)}`);
  if (!messageResponse.ok) throw new Error("Mailpit could not return the new consumer confirmation message.");
  const message = await messageResponse.json();
  const body = [message.HTML || "", message.Text || ""].join("\n");
  const confirmationUrl = [...body.matchAll(/https?:\/\/[^\s"'<>]+/g)]
    .map(match => match[0].replace(/&amp;/g, "&"))
    .find(value => value.includes("/auth/v1/verify") && value.includes("type=signup"));
  if (!confirmationUrl) throw new Error("New consumer signup email did not contain a Supabase confirmation link.");

  await page.goto(confirmationUrl);
  // The callback's session effect routes a new consumer without a profile to onboarding.
  // Wait for that stable destination instead of racing the transient /auth URL.
  await expect(page).toHaveURL(url =>
    url.pathname === "/onboarding" &&
    url.searchParams.get("audience") === "consumer" &&
    url.searchParams.get("returnTo") === "/feed",
  { timeout: 30000 });

  await expect(page.getByRole("heading", { name: /Descubra mais\. Encontre melhor\./i })).toBeVisible();
  const nameField = page.getByPlaceholder("Como podemos chamar você?");
  await nameField.fill(displayName);
  await page.getByRole("button", { name: "Continuar com meu perfil" }).click();
  const errorToast = page.locator('[data-sonner-toast][data-type="error"]').first();
  const outcome = await Promise.race([
    page.waitForURL(url => url.pathname === "/feed", { timeout: 30000 })
      .then(() => ({ kind: "feed" }))
      .catch(() => ({ kind: "timeout" })),
    errorToast.waitFor({ state: "visible", timeout: 30000 })
      .then(async () => ({ kind: "error", message: await errorToast.innerText() }))
      .catch(() => ({ kind: "timeout" })),
  ]);
  if (outcome.kind === "error") {
    // Diagnostic-only replay against the same isolated database and exact payload.
    // This distinguishes a database/RPC rejection from server-function transport,
    // environment or caller-context failures without bypassing the UI assertion.
    const identityLookup = await fetch(
      `${supabaseUrl}/auth/v1/admin/users?page=1&per_page=1000`,
      { headers },
    );
    if (!identityLookup.ok) {
      throw new Error("Consumer onboarding failed in UI; diagnostic identity lookup failed: " + identityLookup.status);
    }
    const identityPayload = await identityLookup.json();
    const identity = (identityPayload.users || []).find(user =>
      String(user.email || "").toLowerCase() === email.toLowerCase()
    );
    if (!identity?.id) throw new Error("Consumer onboarding failed in UI; fresh auth identity was not found for RPC diagnosis.");
    const rpcResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/rubi_complete_commercial_onboarding`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        p_actor: identity.id,
        p_audience: "consumer",
        p_partner_type: null,
        p_name: displayName,
        p_business_name: "",
        p_instagram: "",
        p_document: "",
        p_notes: "",
        p_answers: {},
        p_categories: [],
      }),
    });
    const rpcBody = await rpcResponse.text();
    throw new Error(
      "Consumer onboarding rejected by UI: " + outcome.message +
      ". Isolated direct RPC diagnostic: HTTP " + rpcResponse.status +
      "; response=" + rpcBody.slice(0, 1200) +
      ". A successful direct RPC is diagnostic only and does not count as UI onboarding success."
    );
  }
  if (outcome.kind === "timeout") {
    const pageText = (await page.locator("body").innerText()).slice(-2400);
    throw new Error(
      "Consumer onboarding did not navigate to Feed. Current URL: " + page.url() +
      ". No visible error toast. Visible page tail: " + pageText,
    );
  }
  await expect(page.getByRole("heading", { name: /FEED DE DESCOBERTA/i }).first()).toBeVisible();

  const profileResponse = await fetch(
    `${supabaseUrl}/rest/v1/commercial_profiles?audience=eq.consumer&display_name=eq.${encodeURIComponent(displayName)}&select=id,user_id,audience&limit=5`,
    { headers },
  );
  if (!profileResponse.ok) throw new Error("Could not verify the newly completed consumer profile.");
  const profiles = await profileResponse.json();
  if (profiles.length !== 1 || profiles[0].audience !== "consumer" || !profiles[0].user_id) {
    throw new Error(`Expected exactly one persisted consumer profile; received ${profiles.length}.`);
  }
  const consumerId = profiles[0].user_id;

  // Remove only the local Supabase auth token to simulate a genuine next login.
  await page.evaluate(() => {
    for (const key of Object.keys(localStorage)) {
      if (key.endsWith("-auth-token")) localStorage.removeItem(key);
    }
  });
  await page.goto("/auth?audience=consumer&returnTo=%2Ffeed");
  const loginForm = page.locator("form").filter({ has: page.locator('input[type="password"]') });
  await expect(loginForm).toHaveCount(1);
  await expect(loginForm.locator('input[type="email"]')).toBeVisible();
  await loginForm.locator('input[type="email"]').fill(email);
  await loginForm.locator('input[type="password"]').fill(password);
  await loginForm.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(url => url.pathname === "/feed", { timeout: 30000 });
  await expect(page.getByRole("heading", { name: /FEED DE DESCOBERTA/i }).first()).toBeVisible();

  const identityResponse = await fetch(
    `${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(consumerId)}`,
    { headers },
  );
  if (!identityResponse.ok) throw new Error("Could not verify the fresh consumer identity after the second login.");
  const identity = await identityResponse.json();
  if (String(identity.email || "").toLowerCase() !== email.toLowerCase() || !identity.email_confirmed_at) {
    throw new Error("The fresh consumer identity is not confirmed or does not match the signup email.");
  }
});


for (const viewport of viewports) {
  test.describe(`RUBI consumer search origin filter — ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test("consumer can filter search by catalog origin without merging results", async ({ page }) => {
      await signIn(page, "CONSUMER", "/search");
      const clearHistory = page.getByRole("button", { name: "Limpar histórico de buscas" });
      await expect(clearHistory).toBeVisible();
      await clearHistory.click();
      await expect(page.getByRole("status").filter({ hasText: "Histórico de buscas limpo" })).toBeVisible();
      await expect(page.getByLabel("Filtrar por origem do catálogo")).toBeVisible();
      await expect(page.getByLabel("Filtrar por categoria")).toBeVisible();
      await expect(page.getByPlaceholder("Preço mínimo")).toBeVisible();
      await expect(page.getByPlaceholder("Preço máximo")).toBeVisible();

      const categoryFilter = page.getByLabel("Filtrar por categoria");
      if (await categoryFilter.locator("option").count() > 1) {
        await categoryFilter.selectOption({ index: 1 });
      }
      await page.getByLabel("Preço mínimo").fill("10");
      await page.getByLabel("Preço máximo").fill("500");
      await page.getByLabel("Ordenar resultados").selectOption("price_asc");

      const noMatchQuery = "rubi-no-match-" + Date.now() + "-" + Math.floor(Math.random() * 1000000);
      await page.getByPlaceholder("Buscar produtos e ofertas...").fill(noMatchQuery);
      await page.getByRole("button", { name: "Buscar" }).click();

      const origin = page.getByLabel("Filtrar por origem do catálogo");
      await origin.selectOption("marketplace");
      await expect(page.getByText(/Nenhum produto encontrado para/)).toBeVisible();
      await expect(page.getByRole("region", { name: "Resultados do Marketplace" })).toHaveCount(0);
      await expect(page.getByRole("region", { name: "Resultados da RUBI Store" })).toHaveCount(0);

      await origin.selectOption("rubi_store");
      await expect(page.getByText(/Nenhum produto encontrado para/)).toBeVisible();
      await expect(page.getByRole("region", { name: "Resultados da RUBI Store" })).toHaveCount(0);
      await expect(page.getByRole("region", { name: "Resultados do Marketplace" })).toHaveCount(0);

      await page.getByRole("button", { name: "Limpar", exact: true }).click();
      await expect(origin).toHaveValue("all");
      await expect(categoryFilter).toHaveValue("");
      await expect(page.getByLabel("Preço mínimo")).toHaveValue("");
      await expect(page.getByLabel("Preço máximo")).toHaveValue("");
      await expect(page.getByLabel("Ordenar resultados")).toHaveValue("relevance");
    });
  });
}


for (const viewport of viewports) {
  test.describe(`RUBI consumer recent interest privacy — ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test("consumer recent interest stays personal and does not expose global trends", async ({ page }) => {
      await page.goto("/trending");
      await expect(page.getByRole("heading", { name: "Seu interesse recente" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Entre para acompanhar seu interesse" })).toBeVisible();

      await signIn(page, "CONSUMER", "/trending");
      await expect(page.getByRole("heading", { name: "Seu interesse recente" })).toBeVisible();
      const personalProducts = page.getByRole("region", { name: "Produtos com que você interagiu recentemente" });
      const emptyState = page.getByRole("heading", { name: "Ainda não há interações recentes" });
      await expect(personalProducts.or(emptyState)).toBeVisible();
      await expect(page.getByText(/não representa um ranking global/)).toBeVisible();
      await expect(page.getByText(/Produtos Mais Buscados|interações globais/)).toHaveCount(0);
    });
  });
}



// Premium visual-system and responsive-layout contract across the consumer discovery journey.
for (const viewport of viewports) {
  test.describe(`RUBI consumer premium shell — ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test("consumer premium shell stays consistent across discovery routes", async ({ page }) => {
      await signIn(page, "CONSUMER", "/feed");
      const routes = [
        { path: "/feed", verify: async () => await expect(page.getByRole("navigation", { name: "Explorar RUBI" })).toBeVisible() },
        { path: "/videos", verify: async () => {
          const demoShelf = page.locator('section[aria-label="Exemplos de vídeos demonstrativos"]');
          const publishedClip = page.locator("[id].snap-start").first();
          await expect(demoShelf.or(publishedClip)).toBeVisible({ timeout: 25000 });
        } },
        { path: "/trending", verify: async () => await expect(page.getByRole("heading", { name: "Seu interesse recente" })).toBeVisible() },
        { path: "/favorites", verify: async () => await expect(page.getByRole("heading", { name: "Seus favoritos" })).toBeVisible() },
        { path: "/history", verify: async () => await expect(page.locator("main h1").first()).toBeVisible() },
        { path: "/hub-shop", verify: async () => await expect(page.locator("main h1").first()).toBeVisible() },
        { path: "/search", verify: async () => await expect(page.getByPlaceholder("Buscar produtos e ofertas...")).toBeVisible() },
        { path: "/alerts", verify: async () => await expect(page.getByRole("heading", { name: "Centro de Alertas" })).toBeVisible() },
      ];
      for (const route of routes) {
        await page.goto(route.path);
        await assertPremiumResponsiveShell(page, `consumer ${route.path} ${viewport.name}`);
        await route.verify();
      }
      const productId = process.env.RUBI_QA_APPROVED_STORY_PRODUCT_ID;
      const productTitle = process.env.RUBI_QA_APPROVED_STORY_PRODUCT_TITLE;
      if (!productId || !productTitle) throw new Error("Missing approved disposable RUBI Store product for visual detail QA.");
      await page.goto(`/hub-product/${productId}`);
      await assertPremiumResponsiveShell(page, `consumer RUBI Store detail ${viewport.name}`);
      await expect(page.getByLabel("Apresentação do produto").getByRole("heading", { name: productTitle, exact: true })).toBeVisible();
      await expect(page.locator("#rubi-purchase")).toBeVisible();
    });
  });
}

// Real consumer price-alert lifecycle against a product isolated in disposable local Supabase.
test("consumer manages price alerts from product detail through pause, edit, resume and deletion", async ({ page }) => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) throw new Error("Missing disposable local Supabase admin configuration.");
  const { createClient } = await import("@supabase/supabase-js");
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const unique = Date.now();
  const slug = `rubi-qa-price-alert-${unique}`;
  const title = `RUBI QA Price Alert ${unique}`;
  // Match the minimum valid shape of a consumer-visible Marketplace product:
  // the detail query embeds marketplaces(name, slug), so the fixture must carry
  // a real FK rather than relying on a nullable relationship.
  const { data: marketplace, error: marketplaceError } = await admin
    .from("marketplaces")
    .select("id")
    .limit(1)
    .maybeSingle();
  if (marketplaceError || !marketplace?.id) {
    throw new Error("Could not resolve a disposable Marketplace for the price-alert product: " + (marketplaceError?.message ?? "no marketplace fixture"));
  }
  const { data: product, error: productError } = await admin.from("products").insert({
    title,
    description: "Produto temporário de homologação local de alertas de preço.",
    current_price: 49.9,
    status: "active",
    slug,
    marketplace_id: marketplace.id,
    affiliate_url: "https://checkout.example.test/qa-price-alert",
    images: [],
  }).select("id,slug").single();
  if (productError || !product) throw new Error("Could not create isolated local price-alert product: " + (productError?.message ?? "missing product"));

  let alertId = null;
  const productPageDiagnostics = { pageErrors: [], failedResponses: [] };
  page.on("pageerror", error => productPageDiagnostics.pageErrors.push(error.message));
  page.on("response", async response => {
    if (response.status() < 400) return;
    const url = new URL(response.url());
    let body = "";
    try { body = (await response.text()).slice(0, 600); } catch { body = "response body unavailable"; }
    productPageDiagnostics.failedResponses.push({ status: response.status(), method: response.request().method(), path: url.pathname, body: scrubSensitive(body) });
  });
  try {
    await signIn(page, "CONSUMER", `/product/${slug}`);
    try {
      await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    } catch (error) {
      throw new Error("Disposable Marketplace product did not render on its detail route. " + JSON.stringify({
        pathname: new URL(page.url()).pathname,
        body: (await page.locator("body").innerText()).slice(0, 1800),
        diagnostics: productPageDiagnostics,
        original: error.message,
      }));
    }
    await page.getByRole("button", { name: /Alerta de Preço/i }).click();
    await page.getByLabel("Preço alvo").fill("35.50");
    await page.getByRole("button", { name: "Confirmar", exact: true }).click();
    await expect(page.getByText("Alerta de preço criado.")).toBeVisible();

    const { data: createdAlert, error: alertLookupError } = await admin
      .from("price_alerts")
      .select("id")
      .eq("product_id", product.id)
      .eq("user_id", process.env.RUBI_QA_CONSUMER_USER_ID)
      .single();
    if (alertLookupError || !createdAlert) throw new Error("Consumer alert was not persisted in disposable Supabase: " + (alertLookupError?.message ?? "missing alert"));
    alertId = createdAlert.id;

    // Repeating the create action must explain the existing alert instead of creating a duplicate.
    await page.getByRole("button", { name: /Alerta de Preço/i }).click();
    await page.getByLabel("Preço alvo").fill("30.00");
    await page.getByRole("button", { name: "Confirmar", exact: true }).click();
    await expect(page.getByText(/Você já acompanha este produto/)).toBeVisible();
    const { count: duplicateCount, error: duplicateError } = await admin
      .from("price_alerts")
      .select("id", { count: "exact", head: true })
      .eq("product_id", product.id)
      .eq("user_id", process.env.RUBI_QA_CONSUMER_USER_ID);
    if (duplicateError || duplicateCount !== 1) throw new Error("Duplicate price-alert submission created more than one row.");

    await page.goto("/alerts");
    await expect(page.getByRole("heading", { name: "Centro de Alertas" })).toBeVisible();
    const alertCard = page.locator("div.rounded-3xl").filter({ hasText: title }).first();
    await expect(alertCard).toBeVisible();
    await expect(alertCard).toContainText("R$ 35.5");

    await alertCard.getByRole("button", { name: "Editar alvo" }).click();
    const targetInput = alertCard.getByRole("spinbutton", { name: `Novo preço-alvo para ${title}` });
    await targetInput.fill("32.75");
    await alertCard.getByRole("button", { name: "Salvar", exact: true }).click();
    await expect(alertCard).toContainText("R$ 32.75");
    await page.reload();
    const persistedCard = page.locator("div.rounded-3xl").filter({ hasText: title }).first();
    await expect(persistedCard).toContainText("R$ 32.75");

    await persistedCard.getByRole("button", { name: "Pausar" }).click();
    await expect(persistedCard).toContainText("Inativo");
    await page.reload();
    const pausedCard = page.locator("div.rounded-3xl").filter({ hasText: title }).first();
    await expect(pausedCard.getByRole("button", { name: "Reativar" })).toBeVisible();

    await pausedCard.getByRole("button", { name: "Reativar" }).click();
    await expect(pausedCard).toContainText("Ativo");
    await page.reload();
    const activeCard = page.locator("div.rounded-3xl").filter({ hasText: title }).first();
    await expect(activeCard.getByRole("button", { name: "Pausar" })).toBeVisible();

    await activeCard.getByRole("button", { name: "Excluir alerta de preço" }).click();
    await expect(page.getByText("Nenhum alerta cadastrado")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Nenhum alerta cadastrado")).toBeVisible();
    const { count: remainingCount, error: remainingError } = await admin
      .from("price_alerts")
      .select("id", { count: "exact", head: true })
      .eq("product_id", product.id)
      .eq("user_id", process.env.RUBI_QA_CONSUMER_USER_ID);
    if (remainingError || remainingCount !== 0) throw new Error("Deleted price alert remains persisted.");
  } finally {
    if (alertId) await admin.from("price_alerts").delete().eq("id", alertId);
    await admin.from("products").delete().eq("id", product.id);
  }
});
