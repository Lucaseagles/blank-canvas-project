import {test,expect} from "@playwright/test";
import {browserTarget,RUBI_BROWSER_PATHS,sameOriginNavigation} from "./rubi-browser-e2e-config.mjs";

const origin=browserTarget(process.env.RUBI_BROWSER_TEST_URL || process.env.RUBI_STOREFRONT_URL);
test.use({baseURL:origin,trace:"retain-on-failure"});
const widths=[{name:"mobile",width:390,height:844},{name:"desktop",width:1366,height:768}];

for(const viewport of widths){
 test.describe(`RUBI loja pública — ${viewport.name}`,()=>{
  test.use({viewport:{width:viewport.width,height:viewport.height}});
  test("vitrine HTTPS renderiza e permite descobrir produtos sem pagamento",async({page})=>{
   await page.goto(RUBI_BROWSER_PATHS.store,{waitUntil:"domcontentloaded"});
   await expect(page.getByRole("heading",{name:/Sua próxima descoberta/i})).toBeVisible();
   await expect(page.getByRole("heading",{name:/Explore a coleção/i})).toBeVisible();
   await expect(page.getByRole("link",{name:/Explorar vídeos/i}).first()).toBeVisible();
   // Capture only after catalog and Story queries settle; DOMContentLoaded alone
   // can leave the visual evidence full of loading placeholders.
   await expect(page.locator('section[aria-label="Vitrine de produtos RUBI"] [role="status"]')).toHaveCount(0,{timeout:20000});
   await expect(page.locator('section[aria-label="Stories da loja"][role="status"]')).toHaveCount(0,{timeout:20000});
   await expect(page.getByText("Histórias temporariamente indisponíveis",{exact:true})).toHaveCount(0);
   await expect(page.locator('section[aria-label="Vitrine de produtos RUBI"] [role="alert"]')).toHaveCount(0);
   const productSection=page.locator("#rubi-products");
   const productCards=productSection.locator("article");
   const honestEmptyState=productSection.getByRole("heading",{name:"A vitrine está sendo preparada"});
   await expect(productCards.first().or(honestEmptyState)).toBeVisible();
   expect(sameOriginNavigation(origin,page.url())).toBe(true);
   await page.screenshot({path:`artifacts/rubi-store-${viewport.name}.png`,fullPage:true});
  });
  test("feed de vídeos pode ser aberto sem confirmar pedidos",async({page})=>{
   await page.goto(RUBI_BROWSER_PATHS.videos,{waitUntil:"domcontentloaded"});
   await expect(page.getByRole("link",{name:"Abrir loja oficial RUBI Eagles"})).toBeVisible();
   await page.getByRole("link",{name:"Abrir loja oficial RUBI Eagles"}).click();
   await expect(page.getByRole("heading",{name:/Sua próxima descoberta/i})).toBeVisible();
  });
 });
}

for (const viewport of widths) {
 test.describe(`RUBI consumidor — ${viewport.name}`,()=>{
  test.use({viewport:{width:viewport.width,height:viewport.height}});
  test("Pilar 01 — Home carrega a entrada premium e os caminhos de descoberta",async({page})=>{
   await page.goto(RUBI_BROWSER_PATHS.home,{waitUntil:"domcontentloaded"});
   await expect(page.getByRole("heading",{name:/O futuro das ofertas começa com uma descoberta melhor/i})).toBeVisible();
   await expect(page.getByRole("link",{name:/Explorar descobertas/i})).toBeVisible();
   await expect(page.getByRole("link",{name:/Conhecer a RUBI Store/i})).toBeVisible();
   await expect(page.getByRole("link",{name:/Buscar produtos/i})).toBeVisible();
   expect(sameOriginNavigation(origin,page.url())).toBe(true);
   await page.screenshot({path:`artifacts/rubi-home-${viewport.name}.png`,fullPage:true});
  });
  test("Pilar 02 — Feed abre sem login e oferece descoberta e acesso à loja",async({page})=>{
   await page.goto(RUBI_BROWSER_PATHS.feed,{waitUntil:"domcontentloaded"});
   await expect(page.getByRole("heading",{name:"Produtos para descobrir"})).toBeVisible();
   await expect(page.getByRole("link",{name:"Ver loja"})).toBeVisible();
   await expect(page.getByRole("link",{name:"Explorar vídeos"})).toBeVisible();
   expect(sameOriginNavigation(origin,page.url())).toBe(true);
   await page.screenshot({path:`artifacts/rubi-feed-${viewport.name}.png`,fullPage:true});
  });
  test("Pilar 03 — Busca aceita consulta e apresenta seus controles",async({page})=>{
   await page.goto(RUBI_BROWSER_PATHS.search,{waitUntil:"domcontentloaded"});
   await expect(page.getByRole("heading",{name:"Encontre seu próximo achado"})).toBeVisible();
   const search=page.getByRole("textbox",{name:"Buscar produtos e ofertas"});
   await expect(search).toBeVisible();
   await search.fill("produto para teste");
   await page.getByRole("button",{name:"Buscar",exact:true}).click();
   await expect(page.getByRole("heading",{name:"Encontre seu próximo achado"})).toBeVisible();
   await expect(page.getByRole("combobox",{name:"Filtrar por categoria"})).toBeVisible();
   await expect(page.getByRole("combobox",{name:"Ordenar resultados"})).toBeVisible();
   expect(sameOriginNavigation(origin,page.url())).toBe(true);
   await page.screenshot({path:`artifacts/rubi-search-${viewport.name}.png`,fullPage:true});
  });
  test("Pilar 03 — Categorias permite buscar, filtrar e limpar filtros",async({page})=>{
   await page.goto(RUBI_BROWSER_PATHS.categories,{waitUntil:"domcontentloaded"});
   await expect(page.getByRole("heading",{name:"Categorias",exact:true})).toBeVisible();
   const search=page.getByRole("textbox",{name:"Buscar categoria"});
   await expect(search).toBeVisible();
   await expect(page.getByRole("button",{name:/Mais produtos/})).toBeVisible();
   await expect(page.getByRole("button",{name:/Com produtos/})).toBeVisible();
   await expect(page.getByText(/\d+ de \d+ categorias/)).toBeVisible();
   await expect(page.locator('main[data-rubi-hydrated="true"]')).toBeVisible();
   const sort=page.getByRole("button",{name:/Mais produtos/});
   await sort.click();
   await expect(sort).toHaveAttribute("aria-pressed","true");
   await sort.click();
   await expect(sort).toHaveAttribute("aria-pressed","false");
   await search.fill("categoria-inexistente-qa");
   await expect(search).toHaveValue("categoria-inexistente-qa");
   await expect(page.getByRole("heading",{name:"Nenhuma categoria encontrada"})).toBeVisible();
   await page.getByRole("button",{name:"Limpar filtros"}).click();
   await expect(search).toHaveValue("");
   expect(sameOriginNavigation(origin,page.url())).toBe(true);
   await page.screenshot({path:`artifacts/rubi-categories-${viewport.name}.png`,fullPage:true});
  });
  test("Acessibilidade por teclado — controles de Categorias recebem foco e ativação",async({page})=>{
   await page.goto(RUBI_BROWSER_PATHS.categories,{waitUntil:"domcontentloaded"});
   await expect(page.getByRole("heading",{name:"Categorias",exact:true})).toBeVisible();
   await expect(page.getByText(/\d+ de \d+ categorias/)).toBeVisible();
   await expect(page.locator('main[data-rubi-hydrated="true"]')).toBeVisible();
   const search=page.getByRole("textbox",{name:"Buscar categoria"});
   const sort=page.getByRole("button",{name:/Mais produtos/});
   await search.focus();
   await page.keyboard.press("Tab");
   await expect(sort).toBeFocused();
   await page.keyboard.press("Space");
   await expect(sort).toHaveAttribute("aria-pressed","true");
  });
 });
}

test.describe("RUBI — isolamento sem credenciais",()=>{
 test("feed público do consumidor mantém entrada da loja sem exigir login",async({page})=>{
  await page.goto(RUBI_BROWSER_PATHS.feed,{waitUntil:"domcontentloaded"});
  await expect(page.getByRole("heading",{name:/FEED DE DESCOBERTA/i})).toBeVisible();
  await expect(page.getByRole("heading",{name:/Produtos para descobrir/i})).toBeVisible();
  await expect(page.locator('[aria-label="Carregando oportunidades"]')).toHaveCount(0,{timeout:20000});
  await expect(page.locator('section[aria-label="Movimentos oficiais RUBI"] [role="status"]')).toHaveCount(0,{timeout:20000});
  await expect(page.locator('section[aria-label="Movimentos oficiais RUBI"] [role="alert"]')).toHaveCount(0);
  await expect(page.getByRole("link",{name:"Loja RUBI"})).toBeVisible();
 });
 test("área Master não libera painel para sessão anônima",async({page})=>{
  await page.goto(RUBI_BROWSER_PATHS.master,{waitUntil:"domcontentloaded"});
  await expect(page.locator("body")).toBeVisible();
  // Redirecionamento a /auth é esperado. Mesmo em trânsito, o menu Master não deve aparecer.
  await expect(page.getByText("Produtos cadastrados",{exact:true})).toHaveCount(0);
  await expect(page.getByRole("button",{name:/Criar seção|Cadastrar fornecedor|Publicar oferta/i})).toHaveCount(0);
  await page.screenshot({path:"artifacts/rubi-anonymous-master.png",fullPage:true});
 });
 test("atacado não mostra valores B2B sem login aprovado",async({page})=>{
  await page.goto(RUBI_BROWSER_PATHS.wholesale,{waitUntil:"domcontentloaded"});
  await expect(page.getByText(/Entre na sua conta e solicite aprovação como lojista|Entre na sua conta para consultar preços de atacado/i).first()).toBeVisible({timeout:20000});
  await expect(page.getByText(/Preço base B2B/i)).toHaveCount(0);
 });
 test("portal de parceiros não mostra comissões sem autenticação",async({page})=>{
  await page.goto(RUBI_BROWSER_PATHS.partner,{waitUntil:"domcontentloaded"});
  await expect(page.getByText(/Entre na sua conta para acessar o portal de parceiros|Entre na sua conta\./i).first()).toBeVisible({timeout:20000});
  await expect(page.getByText(/R\$\s*\d[\d.,]*\s*em comissões/i)).toHaveCount(0);
 });
});
