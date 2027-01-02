import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("support inbox sanitizes legacy JSONB messages before returning them to the browser", () => {
  const api = read("./admin-support.functions.ts");
  const sanitizer = read("./rubi-support-message-sanitizer.ts");
  const ui = read("../support/SupportAnalytics.tsx");

  assert.ok(api.includes('import { sanitizeSupportMessages } from "@/lib/rubi-support-message-sanitizer";'));
  assert.ok(api.includes("messages: sanitizeSupportMessages(conversation.messages)"));
  assert.ok(api.includes("return { conversations: sanitizedConversations, availableAssignees, activeUserCount, faqCount: Number(faqCount ?? 0) };"));
  assert.ok(api.includes(".middleware([requireSupportRole])"));

  assert.ok(sanitizer.includes("if (!Array.isArray(value)) return [];"));
  assert.ok(sanitizer.includes("message === null || Array.isArray(message)"));
  assert.ok(sanitizer.includes('typeof id === "string"'));
  assert.ok(sanitizer.includes('typeof type === "string"'));
  assert.ok(sanitizer.includes('typeof text === "string"'));
  assert.ok(sanitizer.includes('typeof source === "string"'));
  assert.ok(!sanitizer.includes("user_id"));
  assert.ok(!sanitizer.includes("JSON.stringify"));

  // Keep client-side parsing as defense in depth; the server is now the first
  // boundary that removes malformed and unsupported JSONB fields.
  assert.ok(ui.includes("function parseMessages(value: unknown)"));
  assert.ok(ui.includes("Array.isArray(message)"));
  assert.ok(ui.includes("candidate[\"text\"]"));
});

test("support inbox response retains only the message fields needed by support operations", () => {
  const sanitizer = read("./rubi-support-message-sanitizer.ts");
  for (const field of ["id", "type", "text", "source"]) {
    assert.ok(sanitizer.includes(`const ${field} = candidate["${field}"]`));
  }
  for (const field of ["user_id", "email", "phone", "metadata", "access_token"]) {
    assert.ok(!sanitizer.includes(`candidate["${field}"]`));
  }
});
