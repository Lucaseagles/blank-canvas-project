export const DEFAULT_PERSONALIZATION_WEIGHTS = Object.freeze({
  view: 1,
  click: 3,
  favorite: 5,
  video_start: 2,
  video_complete: 4,
});

const MAX_PERSONALIZATION_WEIGHT = 100;

/** Normalize persisted weights; missing/invalid values fall back per signal. */
export function normalizePersonalizationWeights(rows: unknown): Record<string, number> {
  const normalized: Record<string, number> = { ...DEFAULT_PERSONALIZATION_WEIGHTS };
  if (!Array.isArray(rows)) return normalized;

  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const candidate = row as { signal_key?: unknown; weight?: unknown };
    if (typeof candidate.signal_key !== "string" || !Object.hasOwn(DEFAULT_PERSONALIZATION_WEIGHTS, candidate.signal_key)) continue;

    const value = typeof candidate.weight === "number"
      ? candidate.weight
      : typeof candidate.weight === "string" && candidate.weight.trim() !== ""
        ? Number(candidate.weight)
        : Number.NaN;

    if (Number.isFinite(value) && value >= 0 && value <= MAX_PERSONALIZATION_WEIGHT) {
      normalized[candidate.signal_key] = value;
    }
  }
  return normalized;
}
