import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("consumer deals avoid unsupported real-time and verification claims", () => {
  const source = readFileSync(new URL("../routes/deals.lazy.tsx", import.meta.url), "utf8");
  assert.match(source, /OFERTAS DO CATÁLOGO/);
  assert.match(source, /Preços, disponibilidade, cupons e condições podem mudar na plataforma de origem/);
  assert.doesNotMatch(source, /VIGILÂNCIA ATIVA|mapeados em tempo real|Inteligência de marketplace verificada/);
  assert.doesNotMatch(source, /Ofertas Relâmpago|Maiores Descontos/);
});

test("consumer deals provide loading, error retry and empty states", () => {
  const source = readFileSync(new URL("../routes/deals.lazy.tsx", import.meta.url), "utf8");
  assert.match(source, /isLoading, error, refetch/);
  assert.match(source, /if \(error\)/);
  assert.match(source, /onClick=\{\(\) => void refetch\(\)\}/);
  assert.match(source, /Nenhuma oferta disponível agora/);
  assert.match(source, /ConsumerDemoShelf area="achadinhos"/);
});
