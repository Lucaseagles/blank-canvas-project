import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const followup = read("./consumer-purchase-followup.functions.ts");
const profile = read("../routes/profile.tsx");

test("purchase follow-up authenticates the access token and scopes declarations to that identity", () => {
  assert.match(followup, /supabaseAdmin\.auth\.getUser\(data\.accessToken\)/);
  assert.match(followup, /\.eq\("user_id", userId\)/);
  assert.match(followup, /\.eq\("event_type", "purchase_declaration_submitted"\)/);
  assert.match(followup, /\.limit\(50\)/);
});

test("HUB declaration product IDs resolve only against hub_products, including historical inactive rows", () => {
  assert.match(followup, /\.from\("hub_products"\)/);
  assert.match(followup, /\.in\("id", productIds\)/);
  assert.doesNotMatch(followup, /\.from\("products"\)/);
  assert.doesNotMatch(followup, /\.eq\("active", true\)/);
  assert.match(followup, /product: productId \? productsById\.get\(productId\) \?\? null : null/);
});

test("consumer profile uses the authenticated server resolver and neutral fallback", () => {
  assert.match(profile, /getConsumerPurchaseFollowup/);
  assert.match(profile, /supabase\.auth\.getSession\(\)/);
  assert.match(profile, /Produto indisponível no catálogo/);
  assert.match(profile, /Aguardando conciliação externa/);
  assert.doesNotMatch(profile, /metadata\["product_id"\].*from\("products"\)/s);
});
