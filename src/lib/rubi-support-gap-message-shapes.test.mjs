import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("support knowledge-gap parsing ignores malformed JSONB message shapes safely", () => {
  const ui = read("../support/SupportGaps.tsx");

  assert.match(ui, /export function parseMessages\(value: unknown\): SupportMessage\[\]/);
  assert.match(ui, /if \(!Array\.isArray\(value\)\) return \[\]/);
  assert.match(ui, /return value\.flatMap\(\(message\): SupportMessage\[\]\s*=>/);
  assert.match(ui, /typeof message !== "object" \|\| message === null \|\| Array\.isArray\(message\)/);
  assert.match(ui, /const type = candidate\["type"\]/);
  assert.match(ui, /const text = candidate\["text"\]/);
  assert.match(ui, /typeof type === "string" \? \{ type \} : \{\}/);
  assert.match(ui, /typeof text === "string" \? \{ text \} : \{\}/);
});

test("support knowledge-gap extraction requires string questions and preserves immediate bot-reply semantics", () => {
  const ui = read("../support/SupportGaps.tsx");

  assert.match(ui, /typeof item\.question === "string" \? item\.question\.trim\(\) : ""/);
  assert.match(ui, /typeof item\.created_at !== "string"/);
  assert.match(ui, /message\.type !== "user" \|\| !message\.text\?\.trim\(\)/);
  assert.match(ui, /const immediateReply = messages\[index \+ 1\]/);
  assert.match(ui, /immediateReply\?\.type === "bot"/);
  assert.doesNotMatch(ui, /messages\.slice\(index \+ 1\)\.find/);
});
