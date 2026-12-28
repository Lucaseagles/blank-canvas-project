import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const favorites = readFileSync(new URL("../routes/favorites.tsx", import.meta.url), "utf8");
const history = readFileSync(new URL("../routes/history.tsx", import.meta.url), "utf8");
const store = readFileSync(new URL("../routes/hub-shop.tsx", import.meta.url), "utf8");
const adminDashboard = readFileSync(new URL("../routes/admin/dashboard.tsx", import.meta.url), "utf8");

test("consumer favorites hero uses the Hub Eagles blue identity, not the former pink palette", () => {
  assert.match(favorites, /from-\[#eaf4ff\].*to-\[#dceaff\]/);
  assert.match(favorites, /text-\[#102b50\]/);
  assert.match(favorites, /bg-\[#174a7e\]/);
  assert.doesNotMatch(favorites, /#d9b2c5|#fff5f8|#dba9c2|#a64d78|#7d3158|#765268|#7e2859|#632047/);
});

test("consumer browsing history hero uses blue surfaces in light and dark themes", () => {
  assert.match(history, /from-\[#eaf4ff\].*to-\[#dceaff\]/);
  assert.match(history, /dark:from-\[#102b50\].*dark:to-\[#030a15\]/);
  assert.doesNotMatch(history, /#fff5f8|#f8edf4|#eee6f1|#54223f|#301c2b|#241b29|#1d1a25/);
});


test("RUBI Store and Master dashboard share the consumer blue visual identity", () => {
  assert.ok(store.includes("bg-primary/25"));
  assert.match(store, /from-sky-200 via-cyan-100 to-white/);
  assert.doesNotMatch(store, /violet|fuchsia/);
  assert.match(adminDashboard, /color: "text-sky-400"/);
  assert.match(adminDashboard, /color: "text-primary"/);
  assert.doesNotMatch(adminDashboard, /text-purple-500|text-pink-500/);
});
