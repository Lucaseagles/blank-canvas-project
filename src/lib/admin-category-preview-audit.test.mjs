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
  assert.ok(page.includes('entityTypes={["category"]}'));
  assert.ok(page.includes("Histórico de categorias"));
  assert.ok(page.includes('entityTypes={["category"]}'));
  assert.ok(page.includes("Histórico de categorias"));
  assert.ok(functions.includes("rubi_manage_category_audited"));
});

test("category audit history masks actor identity and summarizes safe before-after fields", () => {
  const history = readFileSync(new URL("../components/admin/RubiAdminAuditHistory.tsx", import.meta.url), "utf8");
  assert.ok(history.includes("maskAdminAuditActor"));
  assert.ok(history.includes("summarizeAdminAuditValue"));
  assert.ok(!page.includes("actor_email"));
});
