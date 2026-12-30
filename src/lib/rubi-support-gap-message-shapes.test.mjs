import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("support gap extraction sanitizes legacy JSONB message shapes on the server", () => {
  const api = read("./admin-support.functions.ts");

  assert.match(api, /function parseSupportMessages\(value: unknown\)/);
  assert.match(api, /if \(!Array\.isArray\(value\)\) return \[\]/);
  assert.match(api, /return value\.flatMap\(\(message\)/);
  assert.match(api, /typeof message !== "object" \|\| message === null \|\| Array\.isArray\(message\)/);
  assert.match(api, /typeof type === "string" \? \{ type \} : \{\}/);
  assert.match(api, /typeof text === "string" \? \{ text \} : \{\}/);
  assert.match(api, /function extractUnansweredSupportQuestions\(conversations: unknown\[\]\)/);
  assert.match(api, /immediateReply = messages\[index \+ 1\]/);
  assert.match(api, /immediateReply\?\.type !== "bot"/);
  assert.match(api, /unansweredQuestions\.push\(\{ question: message\.text\.trim\(\), asked_at: askedAt \}\)/);
});

test("support gap endpoint returns only question text and timestamps, not full conversations", () => {
  const api = read("./admin-support.functions.ts");
  const ui = read("../support/SupportGaps.tsx");

  assert.match(api, /typeof row\.question === "string" && typeof row\.created_at === "string"/);
  assert.match(api, /unansweredQuestions: extractUnansweredSupportQuestions\(conversations \?\? \[\]\)/);
  assert.doesNotMatch(api, /return \{ logs: logs \?\? \[\], conversations: conversations \?\? \[\] \}/);
  assert.match(ui, /const \{ logs, unansweredQuestions \} = await getAdminSupportGaps/);
  assert.match(ui, /for \(const item of \(unansweredQuestions \?\? \[\]\)/);
  assert.doesNotMatch(ui, /SupportConversation|conversation\.messages|parseMessages\(/);
});

test("support gap extraction validates question values and keeps immediate-reply semantics", () => {
  const api = read("./admin-support.functions.ts");
  const ui = read("../support/SupportGaps.tsx");

  assert.match(api, /typeof row\.question === "string"/);
  assert.match(api, /typeof row\.created_at === "string"/);
  assert.match(api, /typeof conversation\["updated_at"\] === "string"/);
  assert.match(api, /typeof conversation\["created_at"\] === "string"/);
  assert.match(ui, /typeof item\.question === "string" \? item\.question\.trim\(\) : ""/);
  assert.match(ui, /typeof item\.asked_at === "string"/);
});
