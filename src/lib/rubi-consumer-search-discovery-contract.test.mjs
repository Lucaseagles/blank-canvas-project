import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const search = readFileSync(new URL("../components/search/InstantSearch.tsx", import.meta.url), "utf8");
const recentInterest = readFileSync(new URL("../routes/trending.tsx", import.meta.url), "utf8");

test("consumer search keeps catalogs separate and reports the combined successful result count", () => {
  assert.match(search, /aria-label="Resultados da RUBI Store"/);
  assert.match(search, /filteredMarketplace\.length \+ filteredHub\.length/);
  assert.match(search, /Marketplace: \{filteredMarketplace\.length\} · RUBI Store: \{filteredHub\.length\}/);
  assert.match(search, /Nenhum produto encontrado para/);
  assert.match(search, /placeholder="Buscar produtos e ofertas/);
  assert.match(search, /aria-label="Buscar produtos e ofertas"/);
  assert.match(search, /aria-label="Preço mínimo"/);
  assert.match(search, /aria-label="Preço máximo"/);
  assert.match(search, /aria-label="Ordenar resultados"/);
  assert.match(search, /queryKey: \["instant-rubi-store-catalog"\]/);
  assert.match(search, /queryFn: \(\) => withConsumerRequestTimeout\(getHubCatalog\(\)/);
  assert.match(search, /const filteredHub = React\.useMemo\(\(\) =>/);
  assert.match(search, /hubCatalog\.filter\(/);
  assert.match(search, /placeholder="Buscar produtos, marcas e ofertas\.\.\."\s+readOnly\s+onFocus=\{openSearch\}/);
});

test("consumer search exposes only evidence-backed sorting and independent catalog retry actions", () => {
  assert.doesNotMatch(search, /value="newest">Mais recentes/);
  assert.doesNotMatch(search, /Date\.parse\(b\.created_at/);
  assert.doesNotMatch(search, /value="popular">Popularidade/);
  assert.match(search, /isError: hubError, refetch: refetchHub/);
  assert.match(search, /source !== "marketplace" && <Button[^>]*onClick=\{\(\) => void refetchHub\(\)\}/);
  assert.match(search, /source !== "rubi_store" && <Button[^>]*onClick=\{\(\) => void refetchMarketplace\(\)\}/);
});

test("consumer can filter catalog origin without merging Marketplace and RUBI Store", () => {
  assert.match(search, /aria-label="Filtrar por origem do catálogo"/);
  assert.match(search, /option value="marketplace">Marketplace/);
  assert.match(search, /option value="rubi_store">RUBI Store/);
  assert.match(search, /if \(source === "marketplace"\) return \[\]/);
  assert.match(search, /enabled: open && term\.length >= 2 && source !== "rubi_store"/);
  assert.match(search, /enabled: open && term\.length >= 2 && source !== "marketplace"/);
  assert.match(search, /visibleMarketplace = filteredMarketplace\.slice\(0, visibleLimit\)/);
  assert.match(search, /visibleHub = filteredHub\.slice\(0, visibleLimit\)/);
  assert.match(search, /Mostrar mais produtos do Marketplace/);
  assert.match(search, /Mostrar mais ofertas da RUBI Store/);
  assert.match(search, /setVisibleLimit\(20\)/);
  assert.match(search, /setSource\("all"\)/);
  assert.match(search, /Nenhum produto encontrado para/);
});

test("recent interest is private to the signed-in consumer and never falls back to fake global trends", () => {
  assert.match(recentInterest, /Seu interesse recente/);
  assert.match(recentInterest, /\.eq\("user_id", userId\)/);
  assert.match(recentInterest, /\.select\("product_id"\)/);
  assert.match(recentInterest, /PRODUCT_VIEW.*PRODUCT_CLICK.*ADD_FAVORITE/);
  assert.match(recentInterest, /72 \* 60 \* 60 \* 1000/);
  assert.match(recentInterest, /Entre para acompanhar seu interesse/);
  assert.match(recentInterest, /Ainda não há interações recentes/);
  assert.match(recentInterest, /Não foi possível carregar seu histórico recente/);
  assert.match(recentInterest, /topIds\.flatMap/);
  assert.doesNotMatch(recentInterest, /order\("rating"/);
  assert.match(recentInterest, /não representa um ranking global/);
  assert.match(recentInterest, /Ver linha do tempo completa no Histórico/);
  assert.match(recentInterest, /to="\/history"/);
  assert.doesNotMatch(recentInterest, /Produtos Mais Buscados|interações globais/);
});
