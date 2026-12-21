import test from "node:test";
import assert from "node:assert/strict";
import { consumerDemoCoverage, consumerDemoProducts } from "./consumer-demo.fixtures.ts";

test("consumer demo catalog is isolated, explicitly fictional and non-transactional", () => {
  assert.equal(consumerDemoProducts.length, 6);
  assert.equal(new Set(consumerDemoProducts.map((item) => item.id)).size, consumerDemoProducts.length);
  for (const item of consumerDemoProducts) {
    assert.equal(item.commercialStatus, "fictional-demo");
    assert.equal(item.ctaEnabled, false);
    assert.equal(item.imageUrl, null);
    assert.equal(item.imageStatus, "pending-approved-asset");
    assert.ok(item.priceCents > 0);
    assert.ok(item.description.length > 30);
    assert.ok(item.editorialAngle.length > 20);
  }
});

test("RUBI Store and Achadinhos remain separate demo catalog domains", () => {
  assert.deepEqual(consumerDemoProducts.filter((item) => item.area === "store").map((item) => item.id), [
    "store-blend-aura", "store-organiza-glass", "store-thermo-move",
  ]);
  assert.deepEqual(consumerDemoProducts.filter((item) => item.area === "achadinhos").map((item) => item.id), [
    "find-corta-facil", "find-fresh-bag", "find-organiza-box",
  ]);
});

test("all consumer areas have three explicit scenarios", () => {
  assert.equal(consumerDemoCoverage.length, 17);
  assert.equal(new Set(consumerDemoCoverage.map((item) => item.area)).size, 17);
  for (const area of consumerDemoCoverage) assert.equal(area.examples.length, 3, area.area);
});
