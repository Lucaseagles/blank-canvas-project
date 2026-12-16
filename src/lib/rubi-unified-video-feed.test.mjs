import test from "node:test";
import assert from "node:assert/strict";
import { mergeRubiVideoFeed, normalizeRubiBridgeFeed } from "./rubi-unified-video-feed.ts";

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
