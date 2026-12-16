import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("video product click uses the canonical analytics event and product reference", () => {
  const route = read("../routes/videos.tsx");
  const taxonomy = read("./rubi-event-taxonomy.ts");
  const analytics = read("./analytics.ts");
  assert.match(taxonomy, /VIDEO_PRODUCT_CLICKED:\s*"video_product_clicked"/);
  assert.match(route, /trackRubiEvent\(RUBI_EVENT\.VIDEO_PRODUCT_CLICKED/);
  assert.match(route, /video_id:\s*video\.id/);
  assert.match(route, /product_id:\s*product\.id/);
  assert.match(route, /content_source:\s*video\.content_source === "bridge" \? "bridge" : "native"/);
  assert.match(route, /attribution_status:\s*"not_established"/);
  assert.match(analytics, /from\("analytics_events"\)\.insert/);
});

test("video click is observed only on an actual linked product action", () => {
  const route = read("../routes/videos.tsx");
  assert.match(route, /onClick=\{\(\) => handleVideoProductClick\(video\)\}/);
  assert.match(route, /if \(!product\?\.id\) return/);
  assert.match(route, /video_product_clicked/);
});

test("video click telemetry never writes sale or commission state", () => {
  const route = read("../routes/videos.tsx");
  const start = route.indexOf("const handleVideoProductClick");
  const end = route.indexOf("const handleShare", start);
  const handler = route.slice(start, end);
  assert.doesNotMatch(handler, /hub_partner_confirmed_sales|commission|payment_verified|sale_confirmed|rubi_orders/);
  assert.match(handler, /attribution_status:\s*"not_established"/);
});
