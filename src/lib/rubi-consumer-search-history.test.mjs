import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../components/search/InstantSearch.tsx", import.meta.url), "utf8");

test("search history is recorded only after both independent catalogs finish successfully", () => {
  assert.match(source, /const loading = \(source !== "rubi_store" && \(marketplaceLoading \|\| marketplaceFetching\)\)/);
  assert.match(source, /\|\| \(source !== "marketplace" && \(hubLoading \|\| hubFetching\)\)/);
  assert.match(source, /if \(!pendingHistoryTerm \|\| pendingHistoryTerm\.term !== term \|\| loading \|\| failed\) return/);
  assert.match(source, /const resultCount = filteredMarketplace\.length \+ filteredHub\.length/);
  assert.match(source, /result_count: resultCount/);
});

test("Marketplace and RUBI Store results remain separate and are counted together only for history", () => {
  assert.match(source, /filteredMarketplace\.length \+ filteredHub\.length/);
  assert.match(source, /aria-label="Resultados do Marketplace"/);
  assert.match(source, /aria-label="Resultados da RUBI Store"/);
  assert.match(source, /visibleMarketplace\.map/);
  assert.match(source, /visibleHub\.map/);
});

test("input and suggestions share the same search submission and history path", () => {
  assert.match(source, /const submitSearch = \(value = input\)/);
  assert.match(source, /submitSearch\(suggestion\)/);
  assert.match(source, /onSubmit=\{handleSubmit\}/);
  assert.match(source, /setPendingHistoryTerm\(nextTerm \?/);
});

test("history writes stay bound to the account active when the search was submitted", () => {
  assert.match(source, /submittedByUserId: string \| null/);
  assert.match(source, /submittedWhileAuthReady: boolean/);
  assert.match(source, /submittedByUserId: authReady \? userId : null/);
  assert.match(source, /if \(pendingHistoryTerm\.submittedWhileAuthReady && pendingHistoryTerm\.submittedByUserId\)/);
  assert.match(source, /user_id: pendingHistoryTerm\.submittedByUserId/);
  assert.doesNotMatch(source, /insert\(\{\s*user_id: userId/);
});

test("history suggestions remain private to the authenticated user and refresh with auth changes", () => {
  assert.match(source, /queryKey: \["instant-search-suggestions", authReady, userId, normalizeSearch\(term\)\]/);
  assert.match(source, /authReady && userId/);
  assert.match(source, /onAuthStateChange/);
  assert.match(source, /eq\("user_id", userId\)/);
  assert.match(source, /queryKey: \["instant-consumer-search", term, synonymCacheKey\]/);
  assert.match(source, /queryKey: \["instant-rubi-store-catalog"\]/);
});
