const METRIC_KEYS = ["users", "products", "videos", "favorites", "alerts", "clicks"] as const;

type CountQueryResult = { count: number | null; error: { message?: string } | null };

/** Reject missing/invalid counts while preserving explicitly returned zero values. */
export function readAdminCountValues(results: readonly CountQueryResult[], keys: readonly string[]): Record<string, number> {
  if (results.length !== keys.length || keys.length === 0 || new Set(keys).size !== keys.length) {
    throw new Error("Admin metrics query contract mismatch");
  }
  const failedIndex = results.findIndex((result) => result.error);
  if (failedIndex >= 0) throw new Error(`Admin metrics query failed: ${keys[failedIndex]}`);
  const invalidIndex = results.findIndex((result) => !Number.isSafeInteger(result.count) || (result.count ?? -1) < 0);
  if (invalidIndex >= 0) throw new Error(`Admin metrics count unavailable: ${keys[invalidIndex]}`);
  return Object.fromEntries(keys.map((key, index) => [key, results[index].count as number]));
}

/** Preserves the six-field Owner dashboard response contract. */
export function readAdminMetricCounts(results: readonly CountQueryResult[]) {
  return readAdminCountValues(results, METRIC_KEYS);
}
