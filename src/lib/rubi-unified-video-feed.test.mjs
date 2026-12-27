import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { formatVideoCatalogPrice, mergeRubiVideoFeed, normalizeRubiBridgeFeed } from "./rubi-unified-video-feed.ts";

const product = {
  id: "product-1", slug: "produto-1", title: "Produto demonstrativo",
  current_price: 49.9, images: [], status: "active",
};
const bridge = {
  id: "bridge-1", product_id: product.id, title: "Achadinho real",
  subtitle: "Oferta na plataforma de origem", thumbnail: null,
  platform: "shopee", link: "https://shopee.com.br/product/1",
  created_at: "2026-12-16T12:00:00.000Z", products: product,
};

test("bridge entries adapt to the existing feed contract and keep their source identity", () => {
  const [item] = normalizeRubiBridgeFeed([bridge]);
  assert.equal(item.id, "bridge-bridge-1");
  assert.equal(item.content_source, "bridge");
  assert.equal(item.playback_url, bridge.link);
  assert.equal(item.video_products[0].products.id, product.id);
  assert.equal(item.video_products[0].source_kind, "marketplace_product");
});

test("bridge entries without an active marketplace product are excluded", () => {
  assert.deepEqual(normalizeRubiBridgeFeed([
    { ...bridge, products: { ...product, status: "archived" } },
    { ...bridge, products: null },
  ]), []);
});

test("native and bridge entries share one newest-first feed without overwriting source IDs", () => {
  const native = { id: "native-1", created_at: "2026-12-16T11:00:00.000Z" };
  const merged = mergeRubiVideoFeed([native], [bridge], 20);
  assert.deepEqual(merged.map((item) => item.id), ["bridge-bridge-1", "native-1"]);
});

test("feed merge applies a bounded limit and handles invalid limits safely", () => {
  assert.equal(mergeRubiVideoFeed([], [bridge], 0).length, 0);
  assert.equal(mergeRubiVideoFeed([], [bridge], 1000).length, 1);
});

test("public video feed falls back to legacy marketplace associations when multicatalog columns are absent", () => {
  const functions = readFileSync(new URL("./video.functions.ts", import.meta.url), "utf8");
  assert.match(functions, /legacyVideoSelect/);
  assert.match(functions, /isMissingMulticatalogVideoColumn/);
  assert.match(functions, /source_kind: "marketplace_product"/);
  assert.match(functions, /if \(isMissingMulticatalogVideoColumn\(error\)\) return \[\]/);
});

test("consumer video feed identifies the responsible source and does not offer unsupported bridge saves", () => {
  const route = readFileSync(new URL("../routes/videos.tsx", import.meta.url), "utf8");
  assert.match(route, /Origem externa/);
  assert.match(route, /Publicado pela RUBI/);
  assert.match(route, /Link externo cadastrado pela RUBI/);
  assert.match(route, /video\.content_source !== "bridge"/);
  assert.match(route, /marketplaceProductForVideo\(video\)/);
});

test("consumer video feed does not expose raw server or database errors", () => {
  const route = readFileSync(new URL("../routes/videos.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(route, /setLoadError\(error instanceof Error \? error\.message/);
  assert.match(route, /Não foi possível carregar os vídeos agora\. Tente novamente em instantes/);
});

test("video catalog price is hidden for missing or invalid Marketplace and RUBI Store values", () => {
  assert.equal(formatVideoCatalogPrice(null), null);
  assert.equal(formatVideoCatalogPrice(undefined), null);
  assert.equal(formatVideoCatalogPrice(""), null);
  assert.equal(formatVideoCatalogPrice("   "), null);
  assert.equal(formatVideoCatalogPrice("not-a-price"), null);
  assert.equal(formatVideoCatalogPrice(0), null);
  assert.equal(formatVideoCatalogPrice(-1), null);
});

test("video catalog price formats valid numeric values without inventing a fallback", () => {
  assert.equal(formatVideoCatalogPrice(49.9), "R$ 49,90");
  assert.equal(formatVideoCatalogPrice("49.9"), "R$ 49,90");
  assert.equal(formatVideoCatalogPrice("1250"), "R$ 1.250,00");
});

test("RUBI Store video card does not render a zero fallback for missing retail prices", () => {\n  const route = readFileSync(new URL("../routes/videos.tsx", import.meta.url), "utf8");\n  assert.match(route, /formatVideoCatalogPrice\\(hubProductForVideo\\(video\\)\\.retail_price\\)/);\n  assert.doesNotMatch(route, /Number\\(hubProductForVideo\\(video\\)\\.retail_price \\|\\| 0\\)/);\n});\n