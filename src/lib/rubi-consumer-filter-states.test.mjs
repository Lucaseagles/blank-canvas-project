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
  assert.match(hook, /setResults\(nextResults\)/);
  assert.match(hook, /setResults\(\[\]\);\s*setTotalResults\(0\);\s*setError\(/);
});

test("Achadinhos distinguishes query failure from a legitimate empty catalog", () => {
  const products = read("../routes/products.tsx");
  assert.match(products, /filters\.loading \?/);
  assert.match(products, /filters\.error \?/);
  assert.match(products, /filters\.retry\(\)/);
  assert.match(products, /FilterEmptyState onClear=\{filters\.clearFilters\}/);
});

test("catalog and category drawers reuse the parent filter state", () => {
  const drawer = read("../filters/FilterDrawer.tsx");
  const products = read("../routes/products.tsx");
  const category = read("../routes/category/$slug.tsx");
  assert.doesNotMatch(drawer, /const api = useFilters\(/);
  assert.match(drawer, /filters: ReturnType<typeof useFilters>/);
  assert.ok(products.includes("filters={filters}"));
  assert.ok(category.includes("filters={filters} hideCategories"));
});

test("filter options are loaded once per hook instance and do not refetch when selections change", () => {
  const hook = read("../filters/useFilters.ts");
  const loadOptions = hook.slice(hook.indexOf("const loadOptions"), hook.indexOf("const applyFilters"));
  assert.match(loadOptions, /\}, \[\]\);/);
  assert.doesNotMatch(loadOptions, /filters\./);
});

test("category drawer hides the category selector without creating a second filter hook", () => {
  const drawer = read("../filters/FilterDrawer.tsx");
  assert.match(drawer, /hideCategories = false/);
  assert.match(drawer, /!hideCategories && <section>/);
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

 
test("browser QA intercepts session telemetry and cannot write track_event to Supabase", () => {
  const browser = read("../../scripts/rubi-navigation.e2e.spec.mjs");
  assert.match(browser, /test\.beforeEach\(async \(\{ page \}\) => \{/);
  assert.match(browser, /page\.route\("\*\*\/rest\/v1\/rpc\/track_event\*\*"/);
  assert.match(browser, /body: "null"/);
});

test("catalog and filter-option queries have bounded timeouts and abort outstanding requests", () => {
  const hook = read("../filters/useFilters.ts");
  assert.match(hook, /FILTER_QUERY_TIMEOUT_MS = 15_000/);
  assert.match(hook, /setTimeout\(\(\) => \{\s*controller\.abort\(\);\s*rejectTimeout\(new Error\("Filter request timed out"\)\);\s*\}, FILTER_QUERY_TIMEOUT_MS\)/);
  assert.match(hook, /timeoutPromise/);
  assert.match(hook, /Promise\.race\(\[Promise\.all\(/);
  assert.match(hook, /request\.timeoutPromise/);
  assert.match(hook, /\.abortSignal\(request\.signal\)/);
  assert.match(hook, /request\.dispose\(\)/);
  assert.match(hook, /A consulta demorou demais para responder/);
  assert.match(hook, /O carregamento das opções dos filtros demorou demais/);
});

test("missing URL price parameters preserve the safe defaults and do not become zero", () => {
  const hook = read("../filters/useFilters.ts");
  assert.match(hook, /const raw = p\.get\(key\); if \(raw === null \|\| raw\.trim\(\) === ""\) return fallback;/);
  assert.match(hook, /maxPrice: num\("max_price", DEFAULT_MAX_PRICE\)/);
  assert.match(hook, /const DEFAULT_MAX_PRICE = 1_000_000_000/);
});

test("filter state reads URL parameters only after the server/client initial render matches", () => {
  const hook = read("../filters/useFilters.ts");
  assert.match(hook, /useState<FilterState>\(defaults\)/);
  assert.match(hook, /const \[urlReady, setUrlReady\] = useState\(false\)/);
  assert.match(hook, /setFiltersState\(readUrl\(\)\);\s*setUrlReady\(true\)/);
  assert.match(hook, /if \(urlReady\) void applyFilters\(\)/);
});
