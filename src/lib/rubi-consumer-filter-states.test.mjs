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
  assert.match(products, /filters\.error \?/);
  assert.match(products, /filters\.retry\(\)/);
  assert.match(category, /filters\.error\?/);
  assert.match(category, /filters\.retry\(\)/);
  assert.match(drawer, /filters\.optionsError &&/);
  assert.match(drawer, /filters\.retryOptions\(\)/);
});

test("consumer feed distinguishes empty results from load failure and offers retry", () => {
  const feed = read("../routes/feed.lazy.tsx");
  assert.match(feed, /feedError, setFeedError/);
  assert.match(feed, /setFeedError\("Não foi possível carregar suas descobertas/);
  assert.match(feed, /setRetryCount\(\(count\) => count \+ 1\)/);
  assert.match(feed, /feedError \? "Não foi possível mostrar os produtos\."/);
});

test("category detail distinguishes query failure from a missing category", () => {
  const category = read("../routes/category/$slug.tsx");
  assert.match(category, /isError:categoryError,refetch:retryCategory/);
  assert.match(category, /if\(categoryError\)return/);
  assert.match(category, /Não foi possível carregar esta categoria/);
  assert.match(category, /retryCategory\(\)/);
  assert.match(category, /Categoria não encontrada/);
});


test("search suggestion failures are not silently rendered as an empty suggestion list", () => {
  const search = read("../routes/search.lazy.tsx");
  assert.match(search, /isError: suggestionsError, refetch: refetchSuggestions/);
  assert.match(search, /if \(historyError\) throw historyError/);
  assert.match(search, /if \(catalogError\) throw catalogError/);
  assert.match(search, /Não foi possível carregar as sugestões de busca/);
  assert.match(search, /refetchSuggestions\(\)/);
});

 
test("catalog and category drawers reuse the parent filter state instead of firing duplicate queries", () => {
  const drawer = read("../filters/FilterDrawer.tsx");
  const products = read("../routes/products.tsx");
  const category = read("../routes/category/$slug.tsx");
  assert.doesNotMatch(drawer, /const api = useFilters\(/);
  assert.match(drawer, /filters: ReturnType<typeof useFilters>/);
  assert.match(products, /<FilterDrawer[^>]+filters=\{filters\}/);
  assert.match(category, /<FilterDrawer[^>]+filters=\{filters\}/);
});

 
test("filter options are loaded once per hook instance and do not refetch when selections change", () => {
  const hook = read("../filters/useFilters.ts");
  assert.match(hook, /const loadOptions = useCallback\(async \(\) =>/);
  const loadOptions = hook.slice(hook.indexOf("const loadOptions"), hook.indexOf("const applyFilters"));
  assert.match(loadOptions, /\}, \[\]\);/);
  assert.doesNotMatch(loadOptions, /filters\./);
  assert.match(hook, /setResults\(\[\]\);\s*setTotalResults\(0\);\s*setError\(/);
});

test("category drawer hides the category selector without creating a second filter hook", () => {
  const drawer = read("../filters/FilterDrawer.tsx");
  const category = read("../routes/category/$slug.tsx");
  assert.match(drawer, /hideCategories = false/);
  assert.match(drawer, /!hideCategories && <section>/);
  assert.match(category, /filters=\{filters\} hideCategories/);
  assert.doesNotMatch(drawer, /pageType/);
});

 
test("removing the price filter chip restores both price bounds", () => {
  const drawer = read("../filters/FilterDrawer.tsx");
  assert.match(drawer, /key === "minPrice"\) setDraft\(\{ \.\.\.draft, minPrice: filters\.availableFilters\.minPrice, maxPrice: filters\.availableFilters\.maxPrice \}\)/);
});

test("filter option counts are not presented as real zero counts when counts are unavailable", () => {
  const checkbox = read("../filters/FilterCheckbox.tsx");
  assert.match(checkbox, /count !== undefined && count > 0/);
});
