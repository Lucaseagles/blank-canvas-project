import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const instantSearch = readFileSync(new URL("../components/search/InstantSearch.tsx", import.meta.url), "utf8");
const navbar = readFileSync(new URL("../components/layout/Navbar.tsx", import.meta.url), "utf8");
const searchRoute = readFileSync(new URL("../routes/search.lazy.tsx", import.meta.url), "utf8");

test("global navigation opens the same instant search on desktop and mobile", () => {
  assert.match(navbar, /<InstantSearch\s*\/>/);
  assert.match(instantSearch, /Abrir busca instantânea/);
  assert.match(instantSearch, /md:hidden/);
  assert.doesNotMatch(navbar, /Buscar produtos e ofertas\.\.\./);
});

test("the unified instant search preserves the complete search page feature set", () => {
  for (const feature of [
    "Encontre seu próximo achado",
    "Buscar produtos e ofertas...",
    "Limpar histórico de buscas",
    "Filtros",
    "Todas as categorias",
    "Todas as origens",
    "Preço mínimo",
    "Preço máximo",
    "Relevância",
    "Menor preço",
    "Maior preço",
    "Marketplace",
    "RUBI Store",
    "Em alta na RUBI",
    "Mostrar mais produtos do Marketplace",
    "Mostrar mais ofertas da RUBI Store",
    "Tentar novamente",
    "search_history",
    "search_products_fuzzy",
    "trackEvent",
  ]) assert.ok(instantSearch.includes(feature), `missing search feature: ${feature}`);
  assert.match(instantSearch, /from\("categories"\)/);
  assert.match(instantSearch, /from\("search_history"\)\.delete\(\)\.eq\("user_id", userId\)/);
  assert.match(instantSearch, /getRetailHubCatalog/);
  assert.match(instantSearch, /ProductCard/);
});

test("the legacy search route is only an entry point into the unified instant search", () => {
  assert.match(searchRoute, /<InstantSearch initialOpen initialQuery=\{search\.q\} \/>/);
  assert.doesNotMatch(searchRoute, /function SearchPage\(\)[\s\S]*?Filtros/);
});

test("typing remains debounced and results stay in the same panel", () => {
  assert.match(instantSearch, /setTimeout\(\(\) => setTerm\(input\.trim\(\)\), 180\)/);
  assert.match(instantSearch, /enabled: open && term\.length >= 2/);
  assert.doesNotMatch(instantSearch, /Abrir busca completa e filtros/);
});

test("the empty search state is a marketplace-style discovery hub, not a second search page", () => {
  for (const feature of [
    "Explore e descubra",
    "Explore por categoria",
    "Ofertas e achadinhos",
    "Vídeos de descobertas",
    "RUBI Store",
    "Ver todas as categorias",
    "categories.slice(0, 8)",
    'to="/deals"',
    'to="/videos"',
    'to="/hub-shop"',
    'to="/trending"',
  ]) assert.ok(instantSearch.includes(feature), `missing discovery feature: ${feature}`);
  assert.doesNotMatch(instantSearch, /ConsumerDemoShelf/);
  assert.match(instantSearch, /setCategory\(item\.id\); submitSearch\(item\.name\)/);
});
test("closing the standalone search route always returns the consumer to the home screen", () => {
  assert.match(instantSearch, /const closeSearch = \(\) => \{[\s\S]*?setOpen\(false\);[\s\S]*?if \(initialOpen\) void navigate\(\{ to: "\/", replace: true \}\);[\s\S]*?\};/);
  assert.match(instantSearch, /<Dialog open=\{open\} onOpenChange=\{handleOpenChange\}>/);
  assert.match(instantSearch, /if \(!nextOpen\) \{\s*closeSearch\(\);/);
  assert.match(instantSearch, /aria-label=\{initialOpen \? "Voltar ao início" : "Fechar busca"\} onClick=\{closeSearch\}/);
});
