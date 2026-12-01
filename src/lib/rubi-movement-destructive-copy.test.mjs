import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const movement = readFileSync(new URL("../components/store/RubiMovementEngineAdmin.tsx", import.meta.url), "utf8");
const variants = readFileSync(new URL("../components/store/RubiMovementVariantsAdmin.tsx", import.meta.url), "utf8");

test("movement archive confirmation discloses reversibility and retained variants", () => {
  assert.match(movement, /Arquivar este movimento privado\?/);
  assert.match(movement, /movimento e todas as variantes serão preservados e poderão ser restaurados/);
  assert.match(movement, /Movimento arquivado\. Ele e suas variantes foram preservados e podem ser restaurados/);
  assert.doesNotMatch(movement, /Excluir permanentemente este movimento privado/);
  assert.doesNotMatch(movement, /Rascunho retirado\./);
});

test("variant delete confirmation and success copy disclose permanent deletion", () => {
  assert.match(variants, /Excluir permanentemente esta variante privada\?/);
  assert.match(variants, /Variante excluída permanentemente\./);
  assert.doesNotMatch(variants, /Variante removida\./);
});
