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

test("consumer control center exposes an accessible retry path when metrics fail", () => {
  assert.match(dashboard, /<Card role="alert"/);
  assert.match(dashboard, /Tentar novamente/);
  assert.match(dashboard, /onClick=\{\(\) => void query\.refetch\(\)\}/);
});

test("consumer control center announces its initial metrics loading state", () => {
  assert.match(dashboard, /aria-live="polite"/);
  assert.match(dashboard, /aria-busy="true"/);
});
