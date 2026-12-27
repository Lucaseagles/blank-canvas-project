import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("global premium layer provides reusable low-cost surfaces and accessible focus", () => {
  const css = read("../styles.css");
  assert.ok(css.includes(".hub-premium-surface"));
  assert.ok(css.includes(".hub-interactive"));
  assert.ok(css.includes(":focus-visible"));
  assert.ok(css.includes("prefers-reduced-motion: reduce"));
  assert.ok(css.includes("backdrop-filter: none !important"));
});

test("product cards avoid continuous scan and pulse effects and use restrained transitions", () => {
  const card = read("../components/product/ProductCard.tsx");
  assert.ok(!card.includes("animate-scan"));
  assert.ok(!card.includes("animate-pulse"));
  assert.ok(card.includes("duration-200 ease-out"));
  assert.ok(card.includes("group-hover:scale-[1.035]"));
});


test("consumer home premium polish is subtle, interaction-led, and accessible", () => {
  const css = read("../styles.css");
  const home = read("../routes/index.lazy.tsx");
  assert.ok(css.includes(".rubi-consumer-hero__image"));
  assert.ok(css.includes(".rubi-premium-button:hover"));
  assert.ok(css.includes(".rubi-discovery-tile:hover"));
  assert.ok(css.includes(".rubi-premium-button:focus-visible"));
  assert.ok(css.includes("@media (prefers-reduced-motion: reduce)"));
  assert.ok(home.includes("rubi-consumer-hero"));
  assert.ok(home.includes("rubi-premium-button"));
  assert.ok(home.includes("rubi-discovery-tile"));
  assert.equal((home.match(/rubi-discovery-tile/g) ?? []).length, 4);
});


test("consumer product cards and category tiles use polished, accessible visual fallbacks", () => {
  const css = read("../styles.css");
  const card = read("../components/product/ProductCard.tsx");
  const categories = read("../components/product/CategoryStrip.tsx");
  assert.ok(card.includes("rubi-product-card__placeholder"));
  assert.ok(card.includes("Imagem indisponível"));
  assert.ok(card.includes("rubi-product-card__cta"));
  assert.match(card, /aria-label=\{isFavorited \? "Remover dos favoritos" : "Adicionar aos favoritos"\}/);
  assert.match(card, /aria-pressed=\{isFavorited\}/);
  assert.ok(!card.includes("offerScore.toFixed"));
  assert.ok(card.includes("aria-label=\"Imagem do produto indisponível\""));
  assert.ok(categories.includes("rubi-category-tile"));
  assert.ok(css.includes(".rubi-product-card__media"));
  assert.ok(css.includes(".rubi-category-tile:hover"));
  assert.ok(css.includes("@media (prefers-reduced-motion: reduce)"));
});


test("consumer home reconnects the existing continue-browsing history module", () => {
  const home = read("../routes/index.lazy.tsx");
  const history = read("../components/product/ContinueBrowsing.tsx");
  assert.ok(home.includes('import { ContinueBrowsing } from "@/components/product/ContinueBrowsing";'));
  assert.match(home, /<ContinueBrowsing\s+compact\s+limit=\{8\}\s*\/>/);
  assert.ok(home.includes('<CategoryStrip />'));
  assert.ok(history.includes('Continue de onde parou'));
});
