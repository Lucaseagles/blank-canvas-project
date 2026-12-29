import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../routes/admin/recommendations.tsx", import.meta.url), "utf8");
const functions = readFileSync(new URL("./highlights.functions.ts", import.meta.url), "utf8");

test("manual recommendation override has a local preview backed by a real selected product", () => {
  assert.ok(page.includes("Prévia do destaque"));
  assert.ok(page.includes("selectedProduct.images"));
  assert.ok(page.includes("selectedProduct.current_price"));
  assert.ok(page.includes("Prévia local · não aplicada"));
  assert.ok(functions.includes("current_price,images"));
});

test("recommendation actions remain Owner-only and their history is displayed", () => {
  assert.ok(functions.includes("middleware([requireOwnerRole])"));
  assert.ok(page.includes('entityTypes={["category_highlight"]}'));
  assert.ok(page.includes("Histórico de recomendações"));
  assert.ok(functions.includes("rubi_manage_category_highlights_audited"));
});

test("recommendation audit history masks actor identity and summarizes safe fields", () => {
  const history = readFileSync(new URL("../components/admin/RubiAdminAuditHistory.tsx", import.meta.url), "utf8");
  assert.ok(history.includes("maskAdminAuditActor"));
  assert.ok(history.includes("summarizeAdminAuditValue"));
  assert.ok(!page.includes("actor_email"));
});
