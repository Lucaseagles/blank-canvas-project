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

test("product detail CTA validates destination before navigation without waiting on analytics", () => {
  const detail = readFileSync(new URL("../routes/product/$slug.tsx", import.meta.url), "utf8");
  assert.ok(detail.includes("validateLink = useServerFn(validateAffiliateLink)"));
  assert.ok(detail.includes('window.open("about:blank", "_blank")'));
  assert.ok(detail.includes("validation?.valid !== true"));
  assert.ok(detail.includes("popup?.close()"));
  assert.ok(detail.includes("popup.location.replace(destination)"));
  assert.ok(detail.includes("window.location.assign(destination)"));
  assert.ok(detail.includes("void trackOutboundClick(product.id, 'external', destination)"));
});

test("product detail distinguishes request failure from a missing product", () => {
  const detail = readFileSync(new URL("../routes/product/$slug.tsx", import.meta.url), "utf8");
  assert.match(detail, /isLoading, isError, refetch/);
  assert.match(detail, /if \(isError && !product\) return/);
  assert.match(detail, /Não foi possível carregar este produto/);
  assert.match(detail, /onClick=\{\(\) => void refetch\(\)\}/);
  assert.match(detail, /Produto não encontrado/);
});


test("broken product image falls back to the localized placeholder instead of exposing alt text", () => {
  assert.match(card, /const \[imageFailed, setImageFailed\] = useState\(false\)/);
  assert.match(card, /onError=\{\(\) => setImageFailed\(true\)\}/);
  assert.match(card, /image && !imageFailed/);
  assert.match(card, /Imagem do produto indisponível/);
});
