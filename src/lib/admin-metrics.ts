const METRIC_KEYS = ["users", "products", "videos", "favorites", "alerts", "clicks"] as const;

type CountQueryResult = {
  count: number | null;
  error: { message?: string } | null;
};

/**
 * Converts the six Owner dashboard count queries into a trustworthy snapshot.
 * A legitimate zero remains zero; query errors, missing counts and invalid
 * count values reject the entire snapshot instead of manufacturing zeros.
 */
export function readAdminMetricCounts(results: readonly CountQueryResult[]) {
  if (results.length !== METRIC_KEYS.length) {
    throw new Error("Admin metrics query contract mismatch");
  }

  const failedIndex = results.findIndex((result) => result.error);
  if (failedIndex >= 0) {
    throw new Error(`Admin metrics query failed: ${METRIC_KEYS[failedIndex]}`);
  }

  const invalidIndex = results.findIndex(
    (result) => !Number.isSafeInteger(result.count) || (result.count ?? -1) < 0,
  );
  if (invalidIndex >= 0) {
    throw new Error(`Admin metrics count unavailable: ${METRIC_KEYS[invalidIndex]}`);
  }

  return {
    users: results[0].count as number,
    products: results[1].count as number,
    videos: results[2].count as number,
    favorites: results[3].count as number,
    alerts: results[4].count as number,
    clicks: results[5].count as number,
  };
}
