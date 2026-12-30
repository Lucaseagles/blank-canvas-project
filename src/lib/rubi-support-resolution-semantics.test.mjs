import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../support/SupportAnalytics.tsx", import.meta.url), "utf8");

test("support analytics does not present the legacy resolved flag as a human-service resolution rate", () => {
  assert.match(source, /Marcadas como resolvidas/);
  assert.match(source, /Sinalizador legado; não comprova atendimento humano/);
  assert.match(source, /O sinalizador de resolução não comprova resposta ou conclusão por uma pessoa da equipe/);
  assert.doesNotMatch(source, /resolutionRate/);
  assert.doesNotMatch(source, /value: `\$\{resolutionRate/);
});

test("support conversation filters describe the stored flag instead of implying a staffed ticket queue", () => {
  assert.match(source, /Não marcadas como resolvidas/);
  assert.match(source, /Marcada como resolvida/);
  assert.match(source, /Não marcada como resolvida/);
  assert.match(source, /Triagem administrativa em modo de consulta/);
  assert.match(source, /Respostas humanas, atribuição e encerramento ainda não estão disponíveis/);
});
