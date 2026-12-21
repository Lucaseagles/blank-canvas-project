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
  const search = read("../routes/search.tsx");
  assert.match(search, /useServerFn\(getRetailHubCatalog\)/);
  assert.match(search, /queryKey: \['search-hub-catalog'/);
  assert.match(search, /to="\/hub-product\/\$productId"/);
  assert.match(search, /product\.retail_price/);
  assert.match(search, /aria-label="Resultados da RUBI Store"/);
  assert.match(search, /supabase\.rpc\('search_products_fuzzy'/);
  assert.match(search, /from\('products'\)/);
  assert.doesNotMatch(search, /from\('hub_products'\)/);
});

test("legacy admin product publication is not misrepresented as RUBI Store publication", () => {
  const legacyAdmin = read("./seller-center.functions.ts");
  assert.match(legacyAdmin, /from\("products"\)/);
  assert.match(legacyAdmin, /setSellerProductStatus/);
});

test("Hub favorites are authenticated, owner-scoped and isolated from legacy product IDs", () => {
  const engagement = read("./engagement.functions.ts");
  assert.match(engagement, /export const toggleHubFavorite[\\s\\S]*?middleware\\(\\[requireSupabaseAuth\\]\\)/);
  assert.match(engagement, /eq\\("user_id", userId\\)[\\s\\S]*?eq\\("hub_product_id", hubProductId\\)/);
  assert.match(engagement, /product_id: null, hub_product_id: hubProductId/);
  assert.match(engagement, /select\\("product_id,hub_product_id,products/);
  assert.match(engagement, /hub_suppliers!inner\\(active,checkout_host\\)/);
  assert.match(engagement, /approvedRubiCheckout\\(p\\)/);
  assert.match(engagement, /row\\.hub_product_id/);
});

test("Hub product detail tracks catalog identity separately and exposes favorite action", () => {
  const detail = read("../routes/hub-product.$productId.tsx");
  assert.match(detail, /toggleHubFavorite/);
  assert.match(detail, /Adicionar aos favoritos/);
  assert.match(detail, /hub_product_id: product\\.id/);
  assert.match(detail, /catalog_type: "hub_product"/);
  assert.doesNotMatch(detail, /product_id: product\\.id/);
});

test("consumer history resolves and hides Hub products without deleting analytics", () => {
  const history = read("../routes/history.tsx");
  const shelf = read("../components/product/ContinueBrowsing.tsx");
  for (const source of [history, shelf]) {
    assert.match(source, /getRetailHubHistoryProducts/);
    assert.match(source, /hub_product_id/);
    assert.match(source, /hub-product:/);
    assert.match(source, /user_id,hub_product_id/);
  }
  assert.match(history, /PRODUCT_OFFER_VIEWED/);
  assert.match(history, /return items\\.filter\\(x => x\\.product \\|\\| x\\.hubProduct \\|\\| x\\.video\\)/);
});

test("Hub migrations enforce one catalog target and per-user uniqueness", () => {
  const favorites = read("../../supabase/migrations/20261221131500_rubi_hub_favorites_support.sql");
  const history = read("../../supabase/migrations/20261221130000_rubi_hub_product_history_support.sql");
  assert.match(favorites, /favorites_exactly_one_catalog_target/);
  assert.match(favorites, /FOREIGN KEY \\(hub_product_id\\) REFERENCES public\\.hub_products\\(id\\)/);
  assert.match(favorites, /uq_favorites_user_hub_product/);
  assert.match(history, /hidden_from_recently_viewed_exactly_one_target/);
  assert.match(history, /FOREIGN KEY \\(hub_product_id\\) REFERENCES public\\.hub_products\\(id\\)/);
  assert.match(history, /uq_hidden_recent_hub_product/);
});
