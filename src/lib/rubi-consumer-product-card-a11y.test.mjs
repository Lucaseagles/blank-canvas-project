import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const card = readFileSync(new URL("../components/product/ProductCard.tsx", import.meta.url), "utf8");

test("favorite icon button exposes an accessible name and pressed state", () => {
  assert.match(card, /aria-label=\{isFavorited \? "Remover dos favoritos" : "Adicionar aos favoritos"\}/);
  assert.match(card, /aria-pressed=\{isFavorited\}/);
});

test("missing product imagery uses a localized, understandable fallback", () => {
  assert.match(card, /Imagem indisponível/);
  assert.doesNotMatch(card, />No image</);
});

test("internal offer ranking score is not exposed as an unexplained consumer-facing number", () => {
  assert.doesNotMatch(card, /offerScore/);
  assert.doesNotMatch(card, /offerScore\.toFixed/);
  assert.doesNotMatch(card, /<Layers/);
});


test("affiliate CTA opens synchronously, fails closed and recovers when popups are blocked", () => {
  assert.ok(card.includes('window.open("about:blank", "_blank")'));
  assert.ok(card.includes("validation?.valid !== true"));
  assert.ok(card.includes("popup?.close()"));
  assert.ok(card.includes("popup.location.replace(affiliateUrl)"));
  assert.ok(card.includes("window.location.assign(affiliateUrl)"));
  assert.ok(card.includes("Falha ao verificar o link"));
});
