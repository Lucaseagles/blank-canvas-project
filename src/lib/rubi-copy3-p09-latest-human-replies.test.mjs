import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("P09 admin reply view selects the newest bounded window and returns chronological order", () => {
  const api = read("./admin-support.functions.ts");
  const start = api.indexOf("export const listAdminSupportHumanReplies");
  const end = api.indexOf("export const createAdminSupportHumanReply", start);
  assert.ok(start >= 0 && end > start);
  const block = api.slice(start, end);
  assert.ok(block.includes('.order("created_at", { ascending: false })'));
  assert.ok(block.includes('.order("id", { ascending: false })'));
  assert.ok(block.includes(".limit(200)"));
  assert.ok(block.includes("(replies ?? []).reverse()"));
});

test("P09 consumer bubble selects the newest bounded reply window and reverses it for chronological display", () => {
  const bubble = read("../components/support/SupportFloatingBubble.tsx");
  const start = bubble.indexOf('from("support_conversation_replies")');
  const end = bubble.indexOf("if (error) throw error;", start);
  assert.ok(start >= 0 && end > start);
  const query = bubble.slice(start, end);
  assert.ok(query.includes('.order("created_at", { ascending: false })'));
  assert.ok(query.includes('.order("id", { ascending: false })'));
  assert.ok(query.includes(".limit(200)"));
  assert.ok(bubble.includes("[...data].reverse().map((reply:"));
});
