import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("./admin-support.functions.ts", import.meta.url), "utf8");

test("support knowledge gaps only pair an unanswered question with its immediate assistant fallback on the server", () => {
  assert.match(source, /const immediateReply = messages\[index \+ 1\]/);
  assert.match(source, /immediateReply\?\.type !== "bot"/);
  assert.match(source, /immediateReply\.text/);
  assert.doesNotMatch(source, /messages\.slice\(index \+ 1\)\.find/);
});
