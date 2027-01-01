import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const legacyWorkflow = readFileSync(new URL("../../.github/workflows/rubi-local-authenticated-e2e.yml", import.meta.url), "utf8");
const browserWorkflow = readFileSync(new URL("../../.github/workflows/rubi-browser-qa.yml", import.meta.url), "utf8");

test("Copy 03/09 never treats the legacy disposable local Supabase workflow as authenticated QA evidence", () => {
  assert.match(legacyWorkflow, /Archived for reference/);
  assert.match(legacyWorkflow, /Do not run for Copy 03\/09/);
  assert.match(legacyWorkflow, /isolated disposable local Supabase/);
  assert.match(legacyWorkflow, /referenced rubi-four-profile-contract-qa\.yml is not present/);
});

test("public Browser QA explicitly keeps authenticated P07-P09 scenarios out of its pass count", () => {
  assert.match(browserWorkflow, /does not authenticate consumers|not an authenticated/i);
});
