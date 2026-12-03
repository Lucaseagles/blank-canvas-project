import assert from "node:assert/strict";
import test from "node:test";
import { readAdminCountValues, readAdminMetricCounts } from "./admin-metrics.ts";

const success = (count) => ({ count, error: null });
const results = () => [success(1), success(2), success(3), success(4), success(5), success(6)];
const dashboardKeys = ["users", "products", "videos", "favorites", "alerts", "clicks"];

test("admin metrics preserve legitimate zero counts", () => {
  assert.deepEqual(readAdminMetricCounts([success(0), success(0), success(0), success(0), success(0), success(0)]), {
    users: 0, products: 0, videos: 0, favorites: 0, alerts: 0, clicks: 0,
  });
});

test("admin metrics map all six count queries", () => {
  assert.deepEqual(readAdminMetricCounts(results()), { users: 1, products: 2, videos: 3, favorites: 4, alerts: 5, clicks: 6 });
});

for (const [index, key] of dashboardKeys.entries()) {
  test(`admin metrics fail closed when the ${key} query errors`, () => {
    const queries = results();
    queries[index] = { count: null, error: { message: "synthetic database failure" } };
    assert.throws(() => readAdminMetricCounts(queries), new RegExp(`Admin metrics query failed: ${key}`));
  });
  test(`admin metrics reject a missing ${key} count`, () => {
    const queries = results();
    queries[index] = success(null);
    assert.throws(() => readAdminMetricCounts(queries), new RegExp(`Admin metrics count unavailable: ${key}`));
  });
}

test("admin metrics reject incomplete query sets", () => {
  assert.throws(() => readAdminMetricCounts(results().slice(0, 5)), /contract mismatch/);
});

test("admin metrics reject negative, fractional and unsafe integer counts", () => {
  for (const count of [-1, Number.MAX_SAFE_INTEGER + 1, 1.5]) {
    const queries = results();
    queries[0] = success(count);
    assert.throws(() => readAdminMetricCounts(queries), /count unavailable: users/);
  }
});

const intelligenceKeys = ["totalUsers", "newUsers", "prevNewUsers", "totalProducts", "publishedProducts", "publishedVideos", "totalFavorites", "activeAlerts", "periodClicks", "prevPeriodClicks", "productViews", "totalReferrals", "activatedReferrals"];

test("intelligence dashboard validates all thirteen counts and preserves explicit zeros", () => {
  const queries = intelligenceKeys.map((_, index) => success(index === 0 || index === 10 ? 0 : index));
  const values = readAdminCountValues(queries, intelligenceKeys);
  assert.equal(values.totalUsers, 0);
  assert.equal(values.productViews, 0);
  assert.equal(values.activatedReferrals, 12);
});

test("intelligence dashboard rejects missing counts instead of silently defaulting to zero", () => {
  const queries = intelligenceKeys.map(() => success(1));
  queries[11] = success(null);
  assert.throws(() => readAdminCountValues(queries, intelligenceKeys), /count unavailable: totalReferrals/);
});

test("intelligence dashboard identifies the exact failed metric", () => {
  const queries = intelligenceKeys.map(() => success(1));
  queries[8] = { count: null, error: { message: "synthetic database failure" } };
  assert.throws(() => readAdminCountValues(queries, intelligenceKeys), /query failed: periodClicks/);
});

test("admin count contract rejects duplicate keys", () => {
  assert.throws(() => readAdminCountValues([success(1), success(2)], ["users", "users"]), /contract mismatch/);
});
