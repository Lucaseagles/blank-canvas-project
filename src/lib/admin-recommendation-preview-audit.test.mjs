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
  assert.ok(page.includes('entityType: "category_highlight"'));
  assert.ok(page.includes("Histórico de alterações"));
  assert.ok(functions.includes("rubi_manage_category_highlights_audited"));
});
