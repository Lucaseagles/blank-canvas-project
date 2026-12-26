import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const search = readFileSync(new URL("../routes/search.tsx", import.meta.url), "utf8");

test("consumer search keeps catalogs separate and reports the combined successful result count", () => {
  assert.match(search, /aria-label="Resultados da RUBI Store"/);
  assert.match(search, /products\.length \+ hubProducts\.length/);
  assert.match(search, /Marketplace: \{products\.length\}/);
  assert.match(search, /Nenhum resultado no Marketplace/);
  assert.match(search, /placeholder="Buscar produtos e ofertas/);
  assert.match(search, /aria-label="Buscar produtos e ofertas"/);
  assert.match(search, /aria-label="Preço mínimo"/);
  assert.match(search, /aria-label="Preço máximo"/);
  assert.match(search, /aria-label="Ordenar resultados"/);
  assert.doesNotMatch(search, /placeholder="Buscar produtos, marcas/);
});

test("consumer search exposes only evidence-backed sorting and an independent Store retry state", () => {
  assert.doesNotMatch(search, /value="newest">Mais recentes/);
  assert.doesNotMatch(search, /Date\.parse\(b\.created_at/);
  assert.doesNotMatch(search, /value="popular">Popularidade/);
  assert.match(search, /hubProductsError \? <div role="alert"/);
  assert.match(search, /refetchHubProducts\(\)/);
});

test("consumer can filter catalog origin without merging Marketplace and RUBI Store", () => {
  assert.match(search, /aria-label="Filtrar por origem do catálogo"/);
  assert.match(search, /option value="marketplace">Marketplace/);
  assert.match(search, /option value="rubi_store">RUBI Store/);
  assert.match(search, /if \(source === 'marketplace'\) return \[\]/);
  assert.match(search, /if \(source === 'rubi_store'\) return \[\]/);
  assert.match(search, /setSource\('all'\)/);
  assert.match(search, /source !== 'rubi_store'/);
  assert.match(search, /source === 'rubi_store'/);
  assert.match(search, /Nenhuma oferta encontrada na RUBI Store/);
});
