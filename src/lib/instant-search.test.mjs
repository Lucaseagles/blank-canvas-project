import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const instantSearch = readFileSync(new URL("../components/search/InstantSearch.tsx", import.meta.url), "utf8");
const navbar = readFileSync(new URL("../components/layout/Navbar.tsx", import.meta.url), "utf8");

test("global navigation opens an instant search panel on desktop and mobile", () => {
  assert.match(navbar, /<InstantSearch\s*\/>/);
  assert.match(instantSearch, /Abrir busca instantânea/);
  assert.match(instantSearch, /md:hidden/);
});

test("instant search focuses the input when opened and keeps results in the panel", () => {
  assert.match(instantSearch, /inputRef\.current\?\.focus\(\)/);
  assert.match(instantSearch, /Busca instantânea/);
  assert.match(instantSearch, /Digite para ver sugestões e produtos sem sair da tela/);
  assert.match(instantSearch, /instant-consumer-search/);
  assert.match(instantSearch, /instant-rubi-store-catalog/);
  assert.match(instantSearch, /Resultados da RUBI Store/);
  assert.match(instantSearch, /to="\/product\/\$slug"/);
  assert.match(instantSearch, /to="\/hub-product\/\$productId"/);
});

test("instant search only queries after two characters and offers full search as an explicit secondary action", () => {
  assert.match(instantSearch, /enabled: open && term\.length >= 2/);
  assert.match(instantSearch, /Abrir busca completa e filtros/);
  assert.match(instantSearch, /navigate\(\{ to: "\/search", search: \{ q: term \} \}\)/);
});

test("instant search does not navigate away when the search form is submitted", () => {
  assert.match(instantSearch, /const submitSearch = \(event: React\.FormEvent\)/);
  assert.match(instantSearch, /setTerm\(value\)/);
});
