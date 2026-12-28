import {test,expect} from "@playwright/test";
import {assertRubiStoryE2EOrigin,resolveRubiCheckoutAllowedHosts} from "./rubi-staging-story-target.mjs";

const scrubSensitive = (value) => value.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[EMAIL]");

const allowedCheckoutHosts=resolveRubiCheckoutAllowedHosts();
const productId=process.env.RUBI_QA_STORY_PRODUCT_ID;
const storyTitle=process.env.RUBI_QA_STORY_TITLE;
if(!productId||!storyTitle)throw new Error("Disposable local Story fixture environment is missing.");

async function signIn(page, key, path, expectedPath = path) {
  const browserDiagnostics = { pageErrors: [], failedRequests: [], consoleErrors: [], httpErrors: [] };
  page.on("pageerror", (error) => browserDiagnostics.pageErrors.push(error.message));
  page.on("response", async (response) => {
    const request = response.request();
    const responseUrl = new URL(response.url());
    if (responseUrl.pathname.startsWith("/auth/v1/")) {
      browserDiagnostics.authResponses ??= [];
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
  // Wait for React hydration before using the server-rendered login form.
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
}

for(const viewport of [{name:"mobile",width:390,height:844},{name:"desktop",width:1366,height:768}]){
 test.describe(`RUBI Story persistido — bloqueio seguro de publicação — ${viewport.name}`,()=>{
  test.use({viewport:{width:viewport.width,height:viewport.height},isMobile:viewport.name==="mobile",hasTouch:viewport.name==="mobile",deviceScaleFactor:viewport.name==="mobile"?2:1});
  test("Master não publica Story quando produto não possui checkout oficial verificado",async({page})=>{
   await signIn(page,"MASTER","/admin/hub-catalog");
   const storyAdmin=page.getByRole("region",{name:"RUBI Stories por produto"});
   await storyAdmin.getByLabel("Produto").selectOption(productId);
   const storyCard=storyAdmin.getByRole("button",{name:new RegExp(storyTitle)});
   await expect(storyCard).toBeVisible({timeout:20000});
   await storyCard.click();
   await expect(storyAdmin.getByText("Rascunho privado")).toBeVisible();
   const approve=storyAdmin.getByRole("button",{name:"Aprovar e publicar Story"});
   await expect(approve).toBeVisible();
   page.once("dialog",dialog=>dialog.accept());
   await approve.click();
   await expect(page.locator('[data-sonner-toast][data-type="error"]')).toContainText(/checkout oficial aprovado e fornecedor ativo/i);
   await expect(storyAdmin.getByText("Rascunho privado")).toBeVisible();
   await expect(storyAdmin.getByText("Aprovado e visível")).toHaveCount(0);
   await expect(storyAdmin.getByRole("button",{name:"Aprovar e publicar Story"})).toBeVisible();
  });
 });
}


for(const viewport of [{name:"mobile",width:390,height:844},{name:"desktop",width:1366,height:768}]){
 test.describe(`RUBI Story persistido — bloqueio por ausência de direitos — ${viewport.name}`,()=>{
  test.use({viewport:{width:viewport.width,height:viewport.height},isMobile:viewport.name==="mobile",hasTouch:viewport.name==="mobile",deviceScaleFactor:viewport.name==="mobile"?2:1});
  test("Master não publica Story sem confirmação de direitos mesmo com produto e checkout elegíveis",async({page})=>{
   const rightsProductId=process.env.RUBI_QA_RIGHTS_PRODUCT_ID;
   const rightsStoryTitle=process.env.RUBI_QA_RIGHTS_STORY_TITLE;
   if(!rightsProductId||!rightsStoryTitle)throw new Error("Disposable rights-gate Story fixture environment is missing.");
   await signIn(page,"MASTER","/admin/hub-catalog");
   const storyAdmin=page.getByRole("region",{name:"RUBI Stories por produto"});
   await storyAdmin.getByLabel("Produto").selectOption(rightsProductId);
   const storyCard=storyAdmin.getByRole("button",{name:new RegExp(rightsStoryTitle)});
   await expect(storyCard).toBeVisible({timeout:20000});
   await storyCard.click();
   await expect(storyAdmin.getByText("Rascunho privado")).toBeVisible();
   const approve=storyAdmin.getByRole("button",{name:"Aprovar e publicar Story"});
   // The UI must fail closed: without confirmed rights, publication is disabled.
   // Do not click a disabled control and wait for a server toast that cannot occur.
   await expect(approve).toBeDisabled();
   await expect(storyAdmin.getByText("Rascunho privado")).toBeVisible();
   await expect(storyAdmin.getByText("Aprovado e visível")).toHaveCount(0);
  });
 });
}

for(const viewport of [{name:"mobile",width:390,height:844},{name:"desktop",width:1366,height:768}]){
 test.describe("RUBI Story aprovado → produto correspondente → tentativa de checkout oficial permitida — "+viewport.name,()=>{
  test("Master aprova Story e consumidor chega ao limite de navegação HTTPS do checkout autorizado",async({browser})=>{
   const approvedProductId=process.env.RUBI_QA_APPROVED_STORY_PRODUCT_ID;
   const approvedStoryTitle=process.env.RUBI_QA_APPROVED_STORY_TITLE;
   const secondApprovedStoryTitle=process.env.RUBI_QA_APPROVED_STORY_SECOND_TITLE;
   const productTitle=process.env.RUBI_QA_APPROVED_STORY_PRODUCT_TITLE;
   if(!approvedProductId||!approvedStoryTitle||!secondApprovedStoryTitle||!productTitle)throw new Error("Disposable approved Story fixture environment is missing.");
   const masterContext=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},isMobile:viewport.name==="mobile",hasTouch:viewport.name==="mobile",deviceScaleFactor:viewport.name==="mobile"?2:1});
   const masterPage=await masterContext.newPage();
   await signIn(masterPage,"MASTER","/admin/hub-catalog");
   const storyAdmin=masterPage.getByRole("region",{name:"RUBI Stories por produto"});
   await storyAdmin.getByLabel("Produto").selectOption(approvedProductId);
   const storyCard=storyAdmin.getByRole("button",{name:new RegExp(approvedStoryTitle)});
   await expect(storyCard).toBeVisible({timeout:20000});

   // Mobile and desktop share one disposable database in this workflow. Publish once;
   // the second viewport must verify the already-persisted approved state instead.
   if(await storyCard.getByText("Rascunho privado").count()){
    await storyCard.click();
    await expect(storyAdmin.getByRole("button",{name:"Aprovar e publicar Story"})).toBeVisible();
    masterPage.once("dialog",dialog=>dialog.accept());
    await storyAdmin.getByRole("button",{name:"Aprovar e publicar Story"}).click();
    await expect(masterPage.locator('[data-sonner-toast][data-type="success"]').filter({hasText:/Story aprovado para exibição/i})).toBeVisible();
   }else{
    await expect(storyCard).toContainText("Aprovado e visível");
   }
   const secondStoryCard=storyAdmin.getByRole("button",{name:new RegExp(secondApprovedStoryTitle)});
   await expect(secondStoryCard).toBeVisible({timeout:20000});
   if(await secondStoryCard.getByText("Rascunho privado").count()){
    await secondStoryCard.click();
    await expect(storyAdmin.getByRole("button",{name:"Aprovar e publicar Story"})).toBeVisible();
    masterPage.once("dialog",dialog=>dialog.accept());
    await storyAdmin.getByRole("button",{name:"Aprovar e publicar Story"}).click();
    await expect(masterPage.locator('[data-sonner-toast][data-type="success"]').filter({hasText:/Story aprovado para exibição/i})).toBeVisible();
   }else{
    await expect(secondStoryCard).toContainText("Aprovado e visível");
   }
   await masterContext.close();

   const consumerContext=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},isMobile:viewport.name==="mobile",hasTouch:viewport.name==="mobile",deviceScaleFactor:viewport.name==="mobile"?2:1});
   const consumerPage=await consumerContext.newPage();
   await signIn(consumerPage,"CONSUMER","/hub-product/"+approvedProductId);
   const productPresentation=consumerPage.getByRole("region",{name:"Apresentação do produto"});
   await expect(productPresentation.getByRole("heading",{name:productTitle})).toBeVisible();
   const storySection=consumerPage.getByRole("region",{name:"Histórias e vídeos deste produto"});
   await expect(storySection.getByRole("heading",{name:approvedStoryTitle})).toBeVisible({timeout:20000});
   await consumerPage.route("https://cdn.example.test/**",route=>route.abort());
   await storySection.getByRole("button",{name:new RegExp("Abrir Story: "+approvedStoryTitle)}).click();
   const storyViewer=consumerPage.getByRole("dialog");
   await expect(storyViewer).toBeVisible();
   await expect(storyViewer.getByRole("progressbar",{name:"Progresso dos Stories"})).toBeVisible();
   await expect(storyViewer.getByRole("heading",{name:approvedStoryTitle})).toBeVisible();
   await storyViewer.getByRole("button",{name:"Próximo Story"}).click();
   await expect(storyViewer.getByRole("heading",{name:secondApprovedStoryTitle})).toBeVisible();
   await storyViewer.getByRole("button",{name:"Story anterior"}).click();
   await expect(storyViewer.getByRole("heading",{name:approvedStoryTitle})).toBeVisible();
   const offerLink=storyViewer.getByRole("link",{name:/Consultar preço e compra oficial/i});
   await expect(offerLink).toBeVisible();
   await offerLink.click();
   await expect(consumerPage).toHaveURL(new RegExp("/hub-product/"+approvedProductId+"#rubi-purchase$"));
   const checkoutButton=consumerPage.getByRole("button",{name:/Continuar para finalizar no fornecedor/i});
   await expect(checkoutButton).toBeEnabled({timeout:20000});
   await expect(consumerPage.getByText(/A RUBI não solicita nem armazena dados do seu cartão nesta página/i)).toBeVisible();

   // Capture and abort the outbound request: prove the browser attempts the approved
   // provider redirect without sending a request to a real payment page or creating a session.
   // This spec runs only against the disposable local Supabase/Vite fixture.
   // The fixture intentionally uses the reserved .test hostname; never reuse it
   // as a real provider allowlist or in the separately gated hosted-staging workflow.
   const appOrigin=new URL(assertRubiStoryE2EOrigin(consumerPage.url(),process.env.RUBI_STORY_E2E_TARGET));
   let outboundCheckout=null;
   await consumerPage.route("**/*",async route=>{
    const requestUrl=new URL(route.request().url());
    if(requestUrl.origin===appOrigin.origin){
     // Simulate only the server-side intent write failing; keep readiness and all
     // other local application requests intact.
     if(requestUrl.pathname.endsWith("/rest/v1/rpc/rubi_record_checkout_intent")){
      await route.fulfill({status:500,contentType:"application/json",body:JSON.stringify({message:"simulated local intent persistence failure"})});
      return;
     }
     await route.continue();return;
    }
    // Only a top-level document navigation proves the consumer is being redirected.
    // A fetch, XHR, image or other subresource to an allowlisted host must not pass.
    const request=route.request();
    if(request.isNavigationRequest()&&request.resourceType()==="document"&&requestUrl.protocol==="https:"&&requestUrl.port===""&&requestUrl.username===""&&requestUrl.password===""&&allowedCheckoutHosts.includes(requestUrl.hostname.toLowerCase())&&!outboundCheckout){
     outboundCheckout=requestUrl;
     // Fulfill locally with 204: Playwright observes the requested destination,
     // but no network request reaches the provider and no session can be created.
     await route.fulfill({status:204,body:""});
     return;
    }
    await route.abort();
   });
   await checkoutButton.click();
   await expect(consumerPage.getByRole("status").filter({hasText:/não conseguimos registrar esta tentativa para acompanhamento no RUBI/i})).toBeVisible({timeout:10000});
   await expect.poll(()=>outboundCheckout?.hostname??null,{timeout:10000}).not.toBeNull();
   expect(outboundCheckout.protocol).toBe("https:");
   expect(allowedCheckoutHosts).toContain(outboundCheckout.hostname.toLowerCase());
   expect(outboundCheckout.username).toBe("");
   expect(outboundCheckout.password).toBe("");
   // Query values and full destination are deliberately never written to test output.
   expect(outboundCheckout.hostname.length).toBeGreaterThan(0);
   // The external document navigation was aborted; the consumer must remain on
   // the RUBI pre-checkout page and must not land on the provider.
   await expect(consumerPage).toHaveURL(new RegExp("/hub-product/"+approvedProductId+"#rubi-purchase$"));
   await consumerContext.close();
  });
 });
}

for(const viewport of [{name:"mobile",width:390,height:844},{name:"desktop",width:1366,height:768}]){
 test.describe(`Consumidor não recebe Story cuja revisão do movimento ficou obsoleta — ${viewport.name}`,()=>{
  test.use({viewport:{width:viewport.width,height:viewport.height},isMobile:viewport.name==="mobile",hasTouch:viewport.name==="mobile",deviceScaleFactor:viewport.name==="mobile"?2:1});
  test("oculta a revisão obsoleta na experiência autenticada",async({page})=>{
  const approvedProductId=process.env.RUBI_QA_APPROVED_STORY_PRODUCT_ID;
  const staleTitle=process.env.RUBI_QA_STALE_STORY_TITLE;
  if(!approvedProductId||!staleTitle)throw new Error("Disposable stale-revision Story fixture environment is missing.");
  await signIn(page,"CONSUMER","/hub-product/"+approvedProductId);
  await expect(page.getByRole("heading",{name:process.env.RUBI_QA_APPROVED_STORY_TITLE})).toBeVisible({timeout:20000});
  await expect(page.getByRole("heading",{name:staleTitle})).toHaveCount(0);
 });
 });
}


for(const gate of [
 {key:"INACTIVE_PRODUCT",label:"produto inativo"},
 {key:"INACTIVE_SUPPLIER",label:"fornecedor inativo"}
]){
 for(const viewport of [{name:"mobile",width:390,height:844},{name:"desktop",width:1366,height:768}]){
  test.describe(`Master não publica Story com ${gate.label} — ${viewport.name}`,()=>{
   test.use({viewport:{width:viewport.width,height:viewport.height},isMobile:viewport.name==="mobile",hasTouch:viewport.name==="mobile",deviceScaleFactor:viewport.name==="mobile"?2:1});
   test("bloqueia publicação quando produto ou fornecedor está inativo",async({page})=>{
   const gateProductId=process.env[`RUBI_QA_${gate.key}_PRODUCT_ID`];
   const gateStoryTitle=process.env[`RUBI_QA_${gate.key}_STORY_TITLE`];
   if(!gateProductId||!gateStoryTitle)throw new Error(`Disposable ${gate.label} fixture environment is missing.`);
   await signIn(page,"MASTER","/admin/hub-catalog");
   const storyAdmin=page.getByRole("region",{name:"RUBI Stories por produto"});
   await storyAdmin.getByLabel("Produto").selectOption(gateProductId);
   const storyCard=storyAdmin.getByRole("button",{name:new RegExp(gateStoryTitle)});
   await expect(storyCard).toBeVisible({timeout:20000});
   await storyCard.click();
   await expect(storyAdmin.getByText("Rascunho privado")).toBeVisible();
   const approve=storyAdmin.getByRole("button",{name:"Aprovar e publicar Story"});
   await expect(approve).toBeEnabled();
   page.once("dialog",dialog=>dialog.accept());
   await approve.click();
   await expect(page.locator('[data-sonner-toast][data-type="error"]')).toContainText(/checkout oficial aprovado e fornecedor ativo/i);
   await expect(storyAdmin.getByText("Rascunho privado")).toBeVisible();
   await expect(storyAdmin.getByText("Aprovado e visível")).toHaveCount(0);
  });
 });
 }
}

// Runtime expiry lifecycle: clear legacy expiry, prove visibility, set a future expiry,
// prove visibility before the deadline, then prove the same Story disappears afterward.
test("Master aprova Story e consumidor chega ao limite de navegação HTTPS do checkout autorizado — ciclo de expiração real",async({browser})=>{
 test.setTimeout(420_000);
 const approvedProductId=process.env.RUBI_QA_APPROVED_STORY_PRODUCT_ID;
 const approvedStoryTitle=process.env.RUBI_QA_APPROVED_STORY_TITLE;
 if(!approvedProductId||!approvedStoryTitle)throw new Error("Disposable approved Story fixture environment is missing.");
 for(const viewport of [{name:"mobile",width:390,height:844},{name:"desktop",width:1366,height:768}]){
  const contextOptions={viewport:{width:viewport.width,height:viewport.height},isMobile:viewport.name==="mobile",hasTouch:viewport.name==="mobile",deviceScaleFactor:viewport.name==="mobile"?2:1};
  const masterContext=await browser.newContext(contextOptions);
  const masterPage=await masterContext.newPage();
  await signIn(masterPage,"MASTER","/admin/hub-catalog");
  const admin=masterPage.getByRole("region",{name:"RUBI Stories por produto"});
  await admin.getByLabel("Produto").selectOption(approvedProductId);
  const card=admin.getByRole("button",{name:new RegExp(approvedStoryTitle)});
  await expect(card).toBeVisible({timeout:20000});
  if(await card.getByText("Rascunho privado").count()){
   await card.click();
   const approve=admin.getByRole("button",{name:"Aprovar e publicar Story"});
   await expect(approve).toBeVisible();
   masterPage.once("dialog",dialog=>dialog.accept());
   await approve.click();
   await expect(masterPage.locator('[data-sonner-toast][data-type="success"]').filter({hasText:/Story aprovado para exibição/i})).toBeVisible();
  }else{
   await card.click();
   await expect(card).toContainText("Aprovado e visível");
  }
  const expiryInput=admin.getByLabel("Expiração do Story (opcional)");
  const saveExpiry=admin.getByRole("button",{name:"Salvar expiração"});
  await expect(expiryInput).toBeEnabled();
  // Clearing is an explicit audited operation and restores evergreen visibility.
  await expiryInput.fill("");
  await saveExpiry.click();
  await expect(masterPage.locator('[data-sonner-toast][data-type="success"]').filter({hasText:/Expiração removida/i})).toBeVisible();
  await masterContext.close();

  const consumerContext=await browser.newContext(contextOptions);
  const consumerPage=await consumerContext.newPage();
  await signIn(consumerPage,"CONSUMER","/hub-product/"+approvedProductId);
  const storyHeading=consumerPage.getByRole("heading",{name:approvedStoryTitle});
  await expect(storyHeading).toBeVisible({timeout:20000});
  await consumerPage.goto("/hub-shop");
  const storefrontStoryHeading=consumerPage.getByRole("heading",{name:approvedStoryTitle});
  await expect(storefrontStoryHeading).toBeVisible({timeout:20000});

  const adminContext=await browser.newContext(contextOptions);
  const expiryAdminPage=await adminContext.newPage();
  await signIn(expiryAdminPage,"MASTER","/admin/hub-catalog");
  const expiryAdmin=expiryAdminPage.getByRole("region",{name:"RUBI Stories por produto"});
  await expiryAdmin.getByLabel("Produto").selectOption(approvedProductId);
  const expiryCard=expiryAdmin.getByRole("button",{name:new RegExp(approvedStoryTitle)});
  await expiryCard.click();
  const deadlineInput=expiryAdmin.getByLabel("Expiração do Story (opcional)");
  const deadlineSave=expiryAdmin.getByRole("button",{name:"Salvar expiração"});
  const deadline=new Date(Date.now()+2*60_000);
  const localDeadline=new Date(deadline.getTime()-deadline.getTimezoneOffset()*60_000).toISOString().slice(0,16);
  await deadlineInput.fill(localDeadline);
  await deadlineSave.click();
  await expect(expiryAdminPage.locator('[data-sonner-toast][data-type="success"]').filter({hasText:/Expiração do Story atualizada/i})).toBeVisible();

  await consumerPage.goto("/hub-product/"+approvedProductId);
  await expect(consumerPage.getByRole("heading",{name:approvedStoryTitle})).toBeVisible({timeout:20000});
  await consumerPage.goto("/hub-shop");
  await expect(consumerPage.getByRole("heading",{name:approvedStoryTitle})).toBeVisible({timeout:20000});
  // datetime-local has minute precision; wait past the selected minute with a full-minute safety margin before reloading.
  await consumerPage.waitForTimeout(125_000);
  await consumerPage.reload();
  await expect(consumerPage.getByRole("heading",{name:approvedStoryTitle})).toHaveCount(0,{timeout:20000});
  await consumerPage.goto("/hub-product/"+approvedProductId);
  await expect(consumerPage.getByRole("heading",{name:approvedStoryTitle})).toHaveCount(0,{timeout:20000});
  await adminContext.close();
  await consumerContext.close();
 }
});
