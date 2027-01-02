import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../support/SupportAnalytics.tsx", import.meta.url), "utf8");
const composer = readFileSync(new URL("../support/SupportHumanReplies.tsx", import.meta.url), "utf8");

test("support transcript labels only known user and bot message types as such", () => {
  assert.match(source, /last\.type === "user" \? "Consumidor" : last\.type === "bot" \? "Assistente" : "Origem não identificada"/);
  assert.match(source, /message\.type === "user" \? "Consumidor" : message\.type === "bot" \? "Assistente" : "Origem não identificada"/);
  assert.match(source, /message\.type === "bot" \? "Assistente" : "Origem não identificada"/);
  assert.match(composer, /Equipe RUBI/);
  assert.match(source, /Atendimento humano com autoria, atribuição, transferência e encerramento auditados/);
  assert.match(source, /Prioridade e SLA permanecem sem definição aprovada/);
});
