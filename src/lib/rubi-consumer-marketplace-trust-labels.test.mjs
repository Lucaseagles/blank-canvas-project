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


test("product detail never presents a missing or invalid price as R$ 0,00", () => {
  assert.match(source, /Consulte o preço no destino/);
  assert.match(source, /Number\.isFinite\(product\.current_price\)/);
  assert.doesNotMatch(source, /product\.current_price \?\? 0/);
  assert.doesNotMatch(source, /setTargetPrice\(\(\(product\.current_price \?\? 0\)/);
});
