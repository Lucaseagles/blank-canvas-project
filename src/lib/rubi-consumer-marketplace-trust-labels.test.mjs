import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../routes/product/$slug.tsx", import.meta.url), "utf8");

test("product detail identifies marketplace origin without claiming seller verification", () => {
  assert.match(source, /Marketplace de origem/);
  assert.match(source, /Confira vendedor, disponibilidade, entrega e condições na página de destino/);
  assert.doesNotMatch(source, /Loja verificada/);
  assert.doesNotMatch(source, /ShieldCheck/);
});
