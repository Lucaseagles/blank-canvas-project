import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

 test("consumer history includes both uppercase product-detail and lowercase video-feed events", () => {
  for (const path of ["../routes/history.tsx", "../components/product/ContinueBrowsing.tsx"]) {
    const source = read(path);
    assert.match(source, /PRODUCT_VIEW/);
    assert.match(source, /VIDEO_START/);
    assert.match(source, /VIDEO_PROGRESS/);
    assert.match(source, /video_start/);
    assert.match(source, /video_complete/);
  }
});


test("video history cards resume the exact video in the vertical video feed", () => {
  const source = read("../routes/history.tsx");
  assert.match(source, /<Link to="\/videos" hash=\{item\.videoId\}/);
  assert.match(source, /videoIdFromMetadata/);
  assert.match(source, /VIDEO_PROGRESS/);
});
