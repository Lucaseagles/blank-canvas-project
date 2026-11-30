import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const movement = readFileSync(new URL("../components/store/RubiMovementEngineAdmin.tsx", import.meta.url), "utf8");
const variants = readFileSync(new URL("../components/store/RubiMovementVariantsAdmin.tsx", import.meta.url), "utf8");

test("movement delete confirmation discloses permanent deletion and cascading variant loss", () => {
  assert.match(movement, /Excluir permanentemente este movimento privado\?/);
  assert.match(movement, /Todas as variantes vinculadas também serão excluídas/);
  assert.match(movement, /Movimento excluído permanentemente; as variantes vinculadas também são excluídas/);
  assert.doesNotMatch(movement, /Rascunho retirado\./);
});

test("variant delete confirmation and success copy disclose permanent deletion", () => {
  assert.match(variants, /Excluir permanentemente esta variante privada\?/);
  assert.match(variants, /Variante excluída permanentemente\./);
  assert.doesNotMatch(variants, /Variante removida\./);
});
