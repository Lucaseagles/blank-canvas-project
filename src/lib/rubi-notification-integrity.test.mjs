import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("push subscription persistence matches the live global endpoint uniqueness constraint", () => {
  const api = read("../lib/push.functions.ts");
  const hook = read("../hooks/useWebPush.ts");
  assert.match(api, /\.eq\('endpoint', data\.endpoint\)/);
  assert.match(api, /existing\.user_id !== userId/);
  assert.match(api, /\.eq\('id', existing\.id\)\s*\.eq\('user_id', userId\)/);
  assert.doesNotMatch(api, /onConflict:\s*'user_id, endpoint'/);
  assert.match(hook, /subscribe: subscribeMutation\.mutateAsync/);
  assert.match(hook, /unsubscribe: unsubscribeMutation\.mutateAsync/);
});

test("notification reads are scoped to the authenticated owner and missing rows are not reported as success", () => {
  const api = read("../lib/engagement.functions.ts");
  assert.match(api, /\.eq\("user_id", userId\)\s*\.order\("created_at", \{ ascending: false \}\)\s*\.limit\(100\)/);
  assert.match(api, /\.eq\("id", notificationId\)\s*\.eq\("user_id", userId\)\s*\.select\("id"\)\s*\.maybeSingle\(\)/);
  assert.match(api, /if \(!data\) throw new Error\("Notification not found or access denied\."\)/);
});
