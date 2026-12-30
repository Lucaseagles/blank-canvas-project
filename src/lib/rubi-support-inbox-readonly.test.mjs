import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("Owner support analytics exposes a read-only inbox with open/resolved filters and no raw user identifiers", () => {
  const api = read("./admin-support.functions.ts");
  const ui = read("../support/SupportAnalytics.tsx");

  assert.match(api, /getAdminSupportAnalytics[\\s\\S]*?middleware\\(\\[requireOwnerRole\\]\\)/);
  assert.match(api, /select\\("id,user_id,messages,resolved,whatsapp_handoff,created_at,updated_at"\\)/);
  assert.match(ui, /Fila de conversas/);
  assert.match(ui, /Triagem administrativa em modo de consulta/);
  assert.match(ui, /value: "open"/);
  assert.match(ui, /value: "all"/);
  assert.match(ui, /value: "resolved"/);
  assert.match(ui, /conversation\\.resolved !== true/);
  assert.match(ui, /conversation\\.resolved === true/);
  assert.match(ui, /slice\\(0, 30\\)/);
  assert.match(ui, /latestMessage\\(conversation\\.messages\\)/);
  assert.match(ui, /messages\\.map\\(/);
  assert.match(ui, /aria-label="Filtrar conversas"/);
  assert.match(ui, /IDs são abreviados; identificadores de usuário não são exibidos/);
  assert.doesNotMatch(ui, /conversation\\.user_id/);
  assert.doesNotMatch(ui, /supabase\\.from\\("support_conversations"\\)/);
});
