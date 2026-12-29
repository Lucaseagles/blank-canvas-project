import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = readFileSync(new URL("../routes/__root.tsx", import.meta.url), "utf8");
const products = readFileSync(new URL("../routes/products.tsx", import.meta.url), "utf8");

test("SPA route changes re-observe reveal-on-scroll content", () => {
  assert.match(root, /useRouterState\(\{ select: \(state\) => state\.location\.pathname \}\)/);
  assert.match(root, /document\.querySelectorAll\("\.reveal-on-scroll"\)/);
  assert.match(root, /\}, \[pathname\]\);/);
  assert.match(root, /typeof IntersectionObserver === "undefined"[\s\S]*?classList\.add\("is-visible"\)/);
  assert.match(root, /return \(\) => observer\.disconnect\(\)/);
});

test("Achadinhos is visible without depending on the global reveal observer", () => {
  assert.match(products, /createFileRoute\('\/products'\)/);
  assert.match(products, /data-rubi-page="products"/);
  assert.doesNotMatch(products, /reveal-on-scroll/);
});
