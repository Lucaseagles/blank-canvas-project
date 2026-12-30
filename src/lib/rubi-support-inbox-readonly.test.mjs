import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("Owner support analytics exposes a read-only inbox with open/resolved filters and no raw user identifiers", () => {
  const api = read("./admin-support.functions.ts");
  const ui = read("../support/SupportAnalytics.tsx");

  assert.ok(api.includes(".middleware([requireOwnerRole])"));
  assert.ok(api.includes('.select("id,user_id,messages,resolved,whatsapp_handoff,created_at,updated_at")'));
  for (const phrase of [
    "Fila de conversas",
    "Triagem administrativa em modo de consulta",
    'value: "open"',
    'value: "all"',
    'value: "resolved"',
    "conversation.resolved !== true",
    "conversation.resolved === true",
    "slice(0, 30)",
    "latestMessage(conversation.messages)",
    "messages.map(",
    'aria-label="Filtrar conversas"',
    "IDs são abreviados; identificadores de usuário não são exibidos",
  ]) assert.ok(ui.includes(phrase), `missing inbox contract: ${phrase}`);

  assert.ok(!ui.includes("conversation.user_id"));
  assert.ok(!ui.includes('supabase.from("support_conversations")'));
});
