import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const audit = readFileSync(new URL("../routes/admin/consumer-experience-audit.tsx", import.meta.url), "utf8");

test("consumer experience audit inventories the critical public consumer surfaces", () => {
  for (const surface of [
    "Início", "Feed", "Vídeos", "Categorias", "Ofertas do dia", "Ofertas",
    "Em alta", "Busca", "Favoritos", "Histórico", "Alertas", "Perfil",
    "RUBI Store", "Stories", "Catálogo Marketplace",
    "Detalhe de produto Marketplace", "Detalhe de produto RUBI Store",
    "Pré-checkout", "Retorno do checkout", "Suporte"
  ]) {
    assert.ok(audit.includes(`name: "${surface}"`), `missing surface: ${surface}`);
  }
});

test("consumer audit preserves separate Marketplace and RUBI Store product sources", () => {
  assert.match(audit, /Catálogo Marketplace[\s\S]*?products/);
  assert.match(audit, /RUBI Store[\s\S]*?hub_products/);
  assert.match(audit, /não deve ser confundida com Ofertas do dia/);
});

test("consumer audit does not misrepresent checkout return or support as completed flows", () => {
  assert.match(audit, /não comprovam pagamento/);
  assert.match(audit, /Persistência, handoff humano e acessibilidade precisam de E2E/);
  assert.match(audit, /não há rota pública \/checkout\/return comprovada/);
});

test("global visual controls and end-to-end accessibility remain explicitly pending", () => {
  assert.match(audit, /Auditoria visual real por superfície/);
  assert.match(audit, /Preview global isolado/);
  assert.match(audit, /Tema global versionado/);
  assert.match(audit, /Publicação coordenada e rollback/);
  assert.match(audit, /Acessibilidade e jornada ponta a ponta/);
  assert.match(audit, /value={0}/);
});
