import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const intelligence = readFileSync(new URL("./admin_intel.functions.ts", import.meta.url), "utf8");
const dashboard = readFileSync(new URL("../routes/admin/consumer-control-center.tsx", import.meta.url), "utf8");

test("admin intelligence exposes the product-view denominator alongside the calculated ratio", () => {
  assert.match(intelligence, /productViews: counts\["productViews"\]/);
  assert.match(intelligence, /clickToProductViewRatio: counts\["productViews"\] > 0/);
});

test("zero ratio is not misclassified as missing product views when outbound clicks are zero", () => {
  assert.match(dashboard, /data\.kpis\.productViews === 0/);
  assert.match(dashboard, /data\.kpis\.productViews > 0 && data\.kpis\.clicks\.period === 0/);
  assert.doesNotMatch(dashboard, /clickToProductViewRatio === 0/);
});
