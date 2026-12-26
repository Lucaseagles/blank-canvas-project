import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const fixture = readFileSync(new URL("../../scripts/rubi-local-marketplace-feed-fixture.mjs", import.meta.url), "utf8");
const smoke = readFileSync(new URL("../../scripts/rubi-local-marketplace-feed-audit-smoke.sql", import.meta.url), "utf8");
const workflow = readFileSync(new URL("../../.github/workflows/rubi-local-authenticated-e2e.yml", import.meta.url), "utf8");
const e2e = readFileSync(new URL("../../scripts/rubi-local-authenticated.e2e.spec.mjs", import.meta.url), "utf8");
const feed = readFileSync(new URL("../routes/feed.tsx", import.meta.url), "utf8");

test("Marketplace Feed fixture is local-only and creates products through the audited Owner RPC", () => {
  assert.match(fixture, /\["127\.0\.0\.1", "localhost", "::1"\]/);
  assert.match(fixture, /\.from\("marketplaces"\)[\s\S]*?\.eq\("status", "active"\)/);
  assert.match(fixture, /rubi_manage_catalog_product_audited/);
  assert.match(fixture, /p_actor: masterId/);
  assert.match(fixture, /preferred_categories: \[category\.id\]/);
  assert.match(fixture, /filter\(\(id\) => id !== categoryId\)/);
  assert.doesNotMatch(fixture, /\.from\("marketplaces"\)\s*\.insert|\.from\("marketplaces"\)\s*\.update/);
});

test("Marketplace Feed fixture cleanup is run-scoped and deletes product before category", () => {
  const cleanup = fixture.slice(fixture.indexOf('mode === "cleanup"'));
  assert.match(cleanup, /product\.title !== productTitle/);
  assert.match(cleanup, /product\.category_id !== categoryId/);
  assert.ok(cleanup.indexOf('db.from("products").delete()') < cleanup.indexOf('db.from("categories")'));
  assert.match(cleanup, /count !== 0/);
  assert.match(cleanup, /\.eq\("slug", categorySlug\)\.eq\("name", categoryName\)/);
});

test("disposable PostgreSQL smoke proves Owner, non-Owner, invalid payload and atomic audit rollback", () => {
  assert.match(smoke, /has_function_privilege\('service_role'/);
  assert.match(smoke, /has_function_privilege\('anon'/);
  assert.match(smoke, /Owner authorization required/);
  assert.match(smoke, /Invalid product data/);
  assert.match(smoke, /RUBI_QA_FORCED_AUDIT_FAILURE/);
  assert.match(smoke, /transaction was not atomic/);
});

test("Feed coordinator survives retry effect restarts and the browser test holds recovery in flight", () => {
  assert.match(feed, /useRef<ReturnType<typeof createRubiFeedRequestCoordinator>/);
  assert.match(feed, /const coordinator = coordinatorRef\.current!/);
  assert.doesNotMatch(feed, /const coordinator = createRubiFeedRequestCoordinator\(\);/);
  assert.match(e2e, /supabase\.auth\.refreshSession\(\)/);
  assert.match(e2e, /recoveryIntercepted/);
  assert.match(e2e, /same-user retry is still in flight/);
  assert.match(workflow, /consumer Feed preserves current cards through a transient failure and recovers on retry/);
});

test("authenticated local workflow seeds, proves and always cleans the Marketplace Feed fixture", () => {
  assert.match(workflow, /rubi-local-marketplace-feed-fixture\.mjs seed/);
  assert.match(workflow, /rubi-local-marketplace-feed-audit-smoke\.sql/);
  assert.match(workflow, /if: always\(\)[\s\S]*?rubi-local-marketplace-feed-fixture\.mjs cleanup/);
  assert.match(e2e, /consumer Feed preserves current cards through a transient failure and recovers on retry/);
  assert.match(e2e, /supabase\.auth\.refreshSession\(\)/);
});
