import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("the admin navigation clearly separates RUBI Store catalog from affiliate catalog", () => {
  const sidebar = read("../components/admin/AdminSidebar.tsx");
  assert.ok(sidebar.includes('name:"RUBI Store · Produtos",path:"/admin/hub-catalog"'));
  assert.ok(sidebar.includes('name:"Produtos · Catálogo afiliado",path:"/admin/products"'));
});

test("legacy product admin warns and links to the canonical RUBI Store catalog", () => {
  const legacyPage = read("../routes/admin/products.tsx");
  assert.match(legacyPage, /Este é o catálogo afiliado/);
  assert.match(legacyPage, /hub_products/);
  assert.ok(legacyPage.includes('navigate({to:"/admin/hub-catalog"})'));
});

test("RUBI Store admin writes and consumer catalog reads the same hub_products source", () => {
  const catalog = read("./hub-catalog.functions.ts");
  assert.match(catalog, /export const getHubCatalogAdmin[\s\S]*?from\("hub_products"\)/);
  assert.match(catalog, /export const saveHubProductAdmin[\s\S]*?rubi_save_hub_product_audited/);
  assert.match(catalog, /export const getRetailHubCatalog[\s\S]*?from\("hub_products"\)/);
  assert.match(catalog, /\.eq\("active",true\)/);
  assert.match(catalog, /\.eq\("checkout_verified",true\)/);
  assert.match(catalog, /approvedRubiCheckout\(p\)/);
  const publicCatalog = catalog.slice(catalog.indexOf("export const getRetailHubCatalog"), catalog.indexOf("export const getMerchantHubCatalog"));
  assert.doesNotMatch(publicCatalog, /supplier_cost|b2b_base_price|hub_b2b_tiers/);
  const publicDetail = catalog.slice(catalog.indexOf("export const getRetailHubProduct"), catalog.indexOf("export const getMerchantHubCatalog"));
  assert.doesNotMatch(publicDetail, /supplier_cost|b2b_base_price|hub_b2b_tiers/);
});

test("admin product and supplier changes invalidate the consumer Store cache", () => {
  const adminCatalog = read("../routes/admin/hub-catalog.tsx");
  const consumerCatalogKey = /invalidateQueries\(\{\s*queryKey:\s*\["hub-catalog",\s*"retail"\]\s*\}\)/g;
  assert.equal([...adminCatalog.matchAll(consumerCatalogKey)].length, 2);
});

test("consumer signup preserves the selected audience and handles email confirmation", () => {
  const register = read("../routes/register.tsx");
  const auth = read("../routes/auth.tsx");
  assert.match(register, /const selectedAudience = search\.audience \?\? "consumer"/);
  assert.match(register, /data\.session\?\.access_token \? undefined : "1"/);
  assert.match(register, /emailRedirectTo:/);
  assert.match(auth, /signup: z\.enum\(\["1"\]\)\.optional\(\)/);
  assert.match(auth, /search\.signup === "1"/);
  assert.match(auth, /Falta só confirmar seu e-mail/);
});

test("completed consumer onboarding goes to feed", () => {
  const onboarding = read("../routes/onboarding.tsx");
  assert.match(onboarding, /audience === "consumer" \? \(safeReturn \?\? "\/feed"\) : "\/profile"/);
});

test("consumer login sends a completed consumer profile to the feed", () => {
  const auth = read("../routes/auth.tsx");
  assert.match(auth, /search\.audience === "consumer"/);
  assert.match(auth, /navigate\(\{ to: safeReturn \?\? "\/feed", replace: true \}\)/);
  assert.match(auth, /audience: "consumer", returnTo: safeReturn \?\? undefined/);
});

test("the consumer Store page loads the canonical RUBI Store catalog", () => {
  const shop = read("../routes/hub-shop.tsx");
  assert.match(shop, /getRetailHubCatalog/);
  assert.match(shop, /queryKey:\["hub-catalog","retail"\]/);
  assert.match(shop, /<RubiStorefrontSections\s*\/>/);
});

test("consumer search includes verified RUBI Store offers without merging the legacy products catalog", () => {
  // The route is intentionally a thin shell; catalog behavior lives in InstantSearch.
  const search = read("../components/search/InstantSearch.tsx");
  assert.match(search, /useServerFn\(getRetailHubCatalog\)/);
  assert.match(search, /queryKey: \["instant-rubi-store-catalog"\]/);
  assert.match(search, /to="\/hub-product\/\$productId"/);
  assert.match(search, /product\.retail_price/);
  assert.match(search, /aria-label="Resultados da RUBI Store"/);
  assert.match(search, /supabase\.rpc\(["']search_products_fuzzy["']/);
  assert.match(search, /from\("products"\)/);
  assert.doesNotMatch(search, /from\("hub_products"\)/);
});

test("legacy admin product publication is not misrepresented as RUBI Store publication", () => {
  const legacyAdmin = read("./seller-center.functions.ts");
  assert.match(legacyAdmin, /from\("products"\)/);
  assert.match(legacyAdmin, /setSellerProductStatus/);
});