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
