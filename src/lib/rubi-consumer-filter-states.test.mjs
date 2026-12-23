import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("filter queries catch failures and expose separate retry paths", () => {
  const hook = read("../filters/useFilters.ts");
  assert.match(hook, /catch \(error\)[\s\S]*setOptionsError/);
  assert.match(hook, /catch \(error\)[\s\S]*setError/);
  assert.match(hook, /retry: applyFilters/);
  assert.match(hook, /retryOptions: loadOptions/);
  assert.match(hook, /setResults\(\(data \?\? \[\]\) as any\[\]\)/);
});

test("consumer catalog surfaces query errors without hiding retry", () => {
  const products = read("../routes/products.tsx");
  const category = read("../routes/category/$slug.tsx");
  const drawer = read("../filters/FilterDrawer.tsx");
  assert.match(products, /filters\.error &&/);
  assert.match(products, /filters\.retry\(\)/);
  assert.match(category, /filters\.error &&/);
  assert.match(category, /filters\.retry\(\)/);
  assert.match(drawer, /api\.optionsError &&/);
  assert.match(drawer, /api\.retryOptions\(\)/);
});
