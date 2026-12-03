const METRIC_KEYS = ["users", "products", "videos", "favorites", "alerts", "clicks"] as const;

type CountQueryResult = {
  count: number | null;
  error: { message?: string } | null;
};

/**
 * Converts the six Owner dashboard count queries into the stable response shape.
 * A legitimate zero remains zero; any failed query rejects the whole snapshot.
 */
export function readAdminMetricCounts(results: readonly CountQueryResult[]) {
  if (results.length !== METRIC_KEYS.length) {
    throw new Error("Admin metrics query contract mismatch");
  }

  const failedIndex = results.findIndex((result) => result.error);
  if (failedIndex >= 0) {
    throw new Error(`Admin metrics query failed: ${METRIC_KEYS[failedIndex]}`);
  }

  return {
    users: results[0].count ?? 0,
    products: results[1].count ?? 0,
    videos: results[2].count ?? 0,
    favorites: results[3].count ?? 0,
    alerts: results[4].count ?? 0,
    clicks: results[5].count ?? 0,
  };
}
