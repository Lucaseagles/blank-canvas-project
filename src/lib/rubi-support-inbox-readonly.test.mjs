import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("Owner support analytics exposes a read-only inbox with open/resolved filters and no raw user identifiers", () => {
  const api = read("./admin-support.functions.ts");
  const ui = read("../support/SupportAnalytics.tsx");

  assert.ok(api.includes(".middleware([requireOwnerRole])"));
  assert.ok(api.includes('.select("id,messages,resolved,whatsapp_handoff,created_at,updated_at")'));
  assert.ok(api.includes('.select("user_id").not("user_id", "is", null)'));
  assert.ok(api.includes("const activeUserCount = new Set((userRows ?? []).map((row) => row.user_id).filter(Boolean)).size;"));
  assert.ok(api.includes("return { conversations: conversations ?? [], activeUserCount, faqCount: Number(faqCount ?? 0) };"));
  assert.ok(!api.includes('.select("id,user_id,messages,resolved,whatsapp_handoff,created_at,updated_at")'));
  for (const phrase of [
    "Fila de conversas",
    "Triagem administrativa em modo de consulta",
    'value: "open"',
    'value: "all"',
    'value: "resolved"',
    "conversation.resolved !== true",
    "conversation.resolved === true",
    "useState(30)",
    "searchQuery",
    "Buscar no conteúdo das conversas",
    'aria-label="Buscar no conteúdo das conversas"',
    "normalizedQuery",
    "visibleConversations",
    "setVisibleCount((count) => Math.min(count + 30, filteredConversations.length))",
    "Carregar mais conversas",
    "Busca local no conteúdo carregado",
    'aria-live="polite"',
    "latestMessage(conversation.messages)",
    "messages.map(",
    'aria-label="Filtrar conversas"',
    "IDs são abreviados e identificadores de usuário não são exibidos",
  ]) assert.ok(ui.includes(phrase), `missing inbox contract: ${phrase}`);

  assert.ok(ui.includes("setActiveUserCount(result.activeUserCount)"));
  assert.ok(ui.includes("activeUserCount.toLocaleString(\"pt-BR\")"));
  assert.ok(ui.includes("return value.flatMap((message): SupportMessage[] => {"));
  assert.ok(ui.includes("Array.isArray(message)"));
  assert.ok(ui.includes('const text = candidate["text"]'));
  assert.ok(ui.includes('const type = candidate["type"]'));
  assert.ok(ui.includes('...(typeof text === "string" ? { text } : {})'));
  assert.ok(ui.includes('...(typeof type === "string" ? { type } : {})'));
  assert.ok(ui.includes('detail: "Em até 500 conversas recentes"'));
  assert.ok(!ui.includes("user_id"));
  assert.ok(!ui.includes("conversation.user_id"));
  assert.ok(!ui.includes('supabase.from("support_conversations")'));
});
