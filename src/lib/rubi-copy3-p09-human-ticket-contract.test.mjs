import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("P09 human support contract does not treat consumer JSONB as agent-authored messages", () => {
  const migration = read("../../supabase/migrations/20260901015000_sprint27_part3_support.sql");
  const contract = read("../../docs/support/copy-3-p09-human-ticket-contract.md");

  assert.ok(migration.includes("messages jsonb not null default '[]'::jsonb"));
  assert.ok(migration.includes("resolved boolean not null default false"));
  assert.ok(migration.includes("whatsapp_handoff boolean not null default false"));
  assert.ok(migration.includes("Users can update their own support conversations"));

  for (const phrase of [
    "Não adicionar mensagens de agente ao array JSONB",
    "author_type",
    "waiting_consumer",
    "waiting_third_party",
    "Shadow Master",
    "Toda mutação de agente deve passar por função server-side",
    "Não usar support_conversations.messages para mensagens humanas",
    "Não abrir uma segunda inbox",
    "replay somente em banco local descartável ou branch Supabase descartável explicitamente autorizado",
  ]) assert.ok(contract.includes(phrase), `missing P09 ticket contract: ${phrase}`);

  assert.ok(contract.includes("a fila atual é somente leitura"));
  assert.ok(contract.includes("Não simular resposta humana"));
});
