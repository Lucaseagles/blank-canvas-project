import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../support/SupportAnalytics.tsx", import.meta.url), "utf8");

test("support search removes combining diacritics from both query and transcript text", () => {
  const expected = String.raw`replace(/[\u0300-\u036f]/g, "")`;
  assert.equal(source.split(expected).length - 1, 2);
  assert.equal(source.includes(String.raw`replace(/[\\u0300-\\u036f]/g, "")`), false);
});
