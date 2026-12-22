import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_PERSONALIZATION_WEIGHTS, normalizePersonalizationWeights } from "./personalization-weights.ts";

test("all supported consumer events have finite defaults", () => {
  assert.deepEqual(normalizePersonalizationWeights([]), DEFAULT_PERSONALIZATION_WEIGHTS);
  assert.deepEqual(Object.keys(DEFAULT_PERSONALIZATION_WEIGHTS).sort(), [
    "click", "favorite", "video_complete", "video_start", "view",
  ]);
});

test("partial database configuration falls back per missing signal and preserves zero", () => {
  assert.deepEqual(normalizePersonalizationWeights([
    { signal_key: "view", weight: 0 },
    { signal_key: "favorite", weight: "8.5" },
  ]), {
    view: 0, click: 3, favorite: 8.5, video_start: 2, video_complete: 4,
  });
});

test("invalid, negative, excessive and unknown weights cannot poison ranking", () => {
  assert.deepEqual(normalizePersonalizationWeights([
    { signal_key: "view", weight: Number.NaN },
    { signal_key: "click", weight: -1 },
    { signal_key: "favorite", weight: 101 },
    { signal_key: "video_start", weight: "not-a-number" },
    { signal_key: "admin_override", weight: 100 },
  ]), DEFAULT_PERSONALIZATION_WEIGHTS);
});

test("malformed rows and non-array payloads safely use defaults", () => {
  assert.deepEqual(normalizePersonalizationWeights(null), DEFAULT_PERSONALIZATION_WEIGHTS);
  assert.deepEqual(normalizePersonalizationWeights([null, "favorite", {}, { signal_key: "view", weight: Infinity }]), DEFAULT_PERSONALIZATION_WEIGHTS);
});
