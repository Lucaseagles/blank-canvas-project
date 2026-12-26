import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../categories/CategoriesPage.tsx", import.meta.url), "utf8");
const card = readFileSync(new URL("../categories/CategoryCard.tsx", import.meta.url), "utf8");

test("category discovery ranks by catalog count instead of claiming trending from an arbitrary threshold", () => {
  assert.match(source, /mostProductsFirst/);
  assert.match(source, /\(b\.product_count \?\? 0\) - \(a\.product_count \?\? 0\)/);
  assert.match(source, /Mais produtos/);
  assert.match(source, /ArrowDownWideNarrow/);
  assert.doesNotMatch(source, /TrendingUp/);
  assert.doesNotMatch(source, /product_count \?\? 0\) > 500/);
  assert.match(source, /categoriesWithProductsCount/);
  assert.doesNotMatch(card, /productCount > 500|Em alta|isTrending/);
  assert.match(card, /produtos do Marketplace/);
});

test("category discovery preserves search, products-only filter, and clear-all behavior", () => {
  assert.match(source, /category\.name\.toLocaleLowerCase\("pt-BR"\)\.includes\(term\)/);
  assert.match(source, /withProductsOnly/);
  assert.match(source, /setMostProductsFirst\(false\)/);
  assert.match(source, /setWithProductsOnly\(false\)/);
});
