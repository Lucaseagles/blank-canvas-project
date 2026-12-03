import assert from "node:assert/strict";
import test from "node:test";
import { readAdminMetricCounts } from "./admin-metrics.ts";

const success = (count) => ({ count, error: null });
const results = () => [success(1), success(2), success(3), success(4), success(5), success(6)];

test("admin metrics preserve legitimate zero counts", () => {
  assert.deepEqual(
    readAdminMetricCounts([success(0), success(0), success(0), success(0), success(0), success(0)]),
    { users: 0, products: 0, videos: 0, favorites: 0, alerts: 0, clicks: 0 },
  );
});

test("admin metrics map all six count queries without changing the response contract", () => {
  assert.deepEqual(readAdminMetricCounts(results()), {
    users: 1, products: 2, videos: 3, favorites: 4, alerts: 5, clicks: 6,
  });
});

for (const [index, key] of ["users", "products", "videos", "favorites", "alerts", "clicks"].entries()) {
  test(`admin metrics fail closed when the ${key} count query errors`, () => {
    const queries = results();
    queries[index] = { count: null, error: { message: "synthetic database failure" } };
    assert.throws(() => readAdminMetricCounts(queries), new RegExp(`Admin metrics query failed: ${key}`));
  });

  test(`admin metrics reject a missing ${key} count instead of reporting zero`, () => {
    const queries = results();
    queries[index] = success(null);
    assert.throws(() => readAdminMetricCounts(queries), new RegExp(`Admin metrics count unavailable: ${key}`));
  });
}

test("admin metrics reject an incomplete query set instead of returning a partial snapshot", () => {
  assert.throws(() => readAdminMetricCounts(results().slice(0, 5)), /contract mismatch/);
});

test("admin metrics reject negative and unsafe integer counts", () => {
  for (const count of [-1, Number.MAX_SAFE_INTEGER + 1, 1.5]) {
    const queries = results();
    queries[0] = success(count);
    assert.throws(() => readAdminMetricCounts(queries), /count unavailable: users/);
  }
});
