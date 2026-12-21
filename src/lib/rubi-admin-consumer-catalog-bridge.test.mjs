import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("the admin navigation clearly separates RUBI Store catalog from affiliate catalog", () => {
  const sidebar = read("../components/admin/AdminSidebar.tsx");
  assert.match(sidebar, /name:"RUBI Store · Produtos",path:"\/admin\/hub-catalog"/);
  assert.match(sidebar, /name:"Produtos · Catálogo afiliado",path:"\/admin\/products"/);
});

test("legacy product admin warns and links to the canonical RUBI Store catalog", () => {\n  const legacyPage = read("../routes/admin/products.tsx");\n  assert.match(legacyPage, /Este é o catálogo afiliado/);\n  assert.match(legacyPage, /hub_products/);\n  assert.match(legacyPage, /navigate\\(\\{to:"\\/admin\\/hub-catalog"\\}\\)/);\n});\n\ntest("RUBI Store admin writes and consumer catalog reads the same hub_products source", () => {
  const admin = read("./hub-catalog.functions.ts");
  const consumer = read("./hub-catalog.functions.ts");
  assert.match(admin, /export const getHubCatalogAdmin[\s\S]*?from\("hub_products"\)/);
  assert.match(admin, /export const saveHubProductAdmin[\s\S]*?rubi_save_hub_product_audited/);
  assert.match(consumer, /export const getRetailHubCatalog[\s\S]*?from\("hub_products"\)/);
  assert.match(consumer, /\.eq\("active",true\)/);
  assert.match(consumer, /\.eq\("checkout_verified",true\)/);
  assert.match(consumer, /approvedRubiCheckout\(p\)/);
  assert.doesNotMatch(consumer, /supplier_cost/);
});

test("the consumer Store page loads the canonical RUBI Store catalog", () => {
  const shop = read("../routes/hub-shop.tsx");
  assert.match(shop, /getRetailHubCatalog/);
  assert.match(shop, /queryKey:\["hub-catalog","retail"\]/);
  assert.match(shop, /<RubiStorefrontSections\s*\/>/);
});

test("legacy admin product publication is not misrepresented as RUBI Store publication", () => {
  const legacyAdmin = read("../lib/seller-center.functions.ts");
  assert.match(legacyAdmin, /from\("products"\)/);
  assert.match(legacyAdmin, /setSellerProductStatus/);
});
