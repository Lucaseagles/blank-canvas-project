import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../routes/admin/categories.tsx", import.meta.url), "utf8");
const functions = readFileSync(new URL("./admin_intel.functions.ts", import.meta.url), "utf8");

test("category editor previews the exact draft before saving", () => {
  assert.ok(page.includes("Prévia da categoria"));
  assert.ok(page.includes("editing.image_url"));
  assert.ok(page.includes("editing.name.trim()"));
  assert.ok(page.includes("slugify(editing.slug"));
});

test("category changes expose the existing audited history and preserve canonical RPCs", () => {
  assert.ok(page.includes('entityType:"category"'));
  assert.ok(page.includes("Histórico de alterações"));
  assert.ok(page.includes("admin-categories-audit"));
  assert.ok(functions.includes("rubi_manage_category_audited"));
});
