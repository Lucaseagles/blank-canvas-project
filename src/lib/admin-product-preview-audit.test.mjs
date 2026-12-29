import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const products = readFileSync(new URL("../routes/admin/products.tsx", import.meta.url), "utf8");
const offers = readFileSync(new URL("../routes/admin/offers.tsx", import.meta.url), "utf8");
const hub = readFileSync(new URL("../routes/admin/hub-catalog.tsx", import.meta.url), "utf8");

test("Marketplace catalog preview uses real product fields and keeps catalog boundary clear", () => {
  assert.ok(products.includes("Prévia do produto Marketplace"));
  assert.ok(products.includes("previewProduct.images"));
  assert.ok(products.includes("previewProduct.affiliate_url.startsWith"));
  assert.ok(products.includes("Histórico de produtos Marketplace"));
  assert.ok(products.includes("Catálogo Marketplace"));
  assert.ok(products.includes("Abrir RUBI Store · Produtos"));
});

test("offer group preview displays only actual linked products and prices", () => {
  assert.ok(offers.includes("Prévia da oferta"));
  assert.ok(offers.includes("getDetails({data:{id}})"));
  assert.ok(offers.includes("Produtos vinculados"));
  assert.ok(offers.includes("Histórico de ofertas"));
});

test("RUBI Store remains on hub_products and uses its existing preview", () => {
  assert.ok(hub.includes("RubiAdminOfferPreview"));
  assert.ok(hub.includes('entityTypes={["hub_product"'));
  assert.ok(hub.includes("Histórico RUBI Store"));
});

test("shared audit panel masks authors and shows safe before-after summaries", () => {
  const history = readFileSync(new URL("../components/admin/RubiAdminAuditHistory.tsx", import.meta.url), "utf8");
  assert.ok(history.includes("maskAdminAuditActor"));
  assert.ok(history.includes("summarizeAdminAuditValue"));
  assert.ok(history.includes("Antes"));
  assert.ok(history.includes("Depois"));
  assert.ok(!history.includes("{entry.actor_email}"));
  assert.ok(!history.includes("{entry.actor_user_id}"));
});
