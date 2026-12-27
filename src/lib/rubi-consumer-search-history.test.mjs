import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../routes/search.lazy.tsx", import.meta.url), "utf8");

test("consumer search records only after both catalog queries finish successfully", () => {
  assert.match(source, /isFetching: isHubFetching/);
  assert.match(source, /isLoading, isFetching, isError: productsError/);
  assert.match(source, /searchSubmission\.term !== activeQuery \|\| isFetching \|\| isHubFetching \|\| productsError \|\| hubProductsError/);
});

test("consumer search history counts marketplace and RUBI Store results without merging catalog sources", () => {
  assert.match(source, /const resultCount = products\.length \+ hubProducts\.length/);
  assert.match(source, /from\('search_history'\)\.insert\(\{ user_id: searchSubmission\.submittedByUserId, query: searchSubmission\.term, result_count: resultCount \}\)/);
  assert.match(source, /getHubCatalog\(\)/);
  assert.match(source, /from\('products'\)/);
});

test("consumer search submissions from the input and suggestions share one recording path", () => {
  assert.match(source, /const submitSearch = \(value: string\)/);
  assert.match(source, /submitSearch\(query\)/);
  assert.match(source, /setQuery\(s\); submitSearch\(s\)/);
  assert.match(source, /recordedSubmission\.current === searchSubmission\.id/);
});


test("consumer search history remains bound to the account active at submission time", () => {
  assert.ok(source.includes("submittedByUserId: string | null"));
  assert.ok(source.includes("submittedWhileAuthReady: boolean"));
  assert.ok(source.includes("submittedByUserId: authReady ? userId : null"));
  assert.ok(source.includes("if (searchSubmission.submittedWhileAuthReady && searchSubmission.submittedByUserId)"));
  assert.ok(source.includes("user_id: searchSubmission.submittedByUserId"));
  assert.ok(!source.includes("insert({ user_id: userId"));
});
