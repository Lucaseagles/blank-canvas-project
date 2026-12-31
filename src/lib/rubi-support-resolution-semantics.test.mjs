import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../support/SupportAnalytics.tsx", import.meta.url), "utf8");

test("support analytics does not present the legacy resolved flag as a human-service resolution rate", () => {
  assert.match(source, /Marcadas como resolvidas/);
  assert.match(source, /Encerradas com registro humano/);
  assert.match(source, /Encerradas com registro humano/);
  assert.match(source, /Inclui registros antigos sem evidência completa/);
  assert.match(source, /Registros antigos podem conter apenas o sinalizador; novas resoluções registram responsável, data e motivo/);
  assert.doesNotMatch(source, /resolutionRate/);
  assert.doesNotMatch(source, /value: `\$\{resolutionRate/);
});

test("support conversation filters describe the stored flag instead of implying a staffed ticket queue", () => {
  assert.match(source, /Não marcadas como resolvidas/);
  assert.match(source, /Marcada como resolvida/);
  assert.match(source, /Não marcada como resolvida/);
  assert.match(source, /Atendimento humano com autoria, atribuição, transferência e encerramento auditados/);
  assert.match(source, /"Em atendimento"/);
  assert.match(source, /"Pendente"/);
  assert.match(source, /"Encerrada"/);
  assert.match(source, /Prioridade e SLA permanecem sem definição aprovada/);
});
