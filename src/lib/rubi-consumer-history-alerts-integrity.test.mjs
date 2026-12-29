import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("history does not turn authentication failures into a successful empty result", () => {
  const history = read("../routes/history.tsx");
  assert.match(history, /const \{ data: auth, error: authError \} = await supabase\.auth\.getUser\(\)/);
  assert.match(history, /if \(authError\) throw authError/);
  assert.match(history, /if \(error\) throw error;[\s\S]*return data\.session\?\.user\.id === expectedUserId/);
  assert.match(history, /sessionError/);
});


test("history remains usable when the connected schema lacks the optional hub hide column", () => {
  const history = read("../routes/history.tsx");
  assert.match(history, /function isMissingHistoryHubProductColumn/);
  assert.match(history, /candidate\.code === "42703"/);
  assert.match(history, /candidate\.code === "PGRST204"/);
  assert.match(history, /isMissingHistoryHubProductColumn\(hiddenResult\.error\)/);
  assert.match(history, /hiddenResult = await readHidden\(false\)/);
  assert.match(history, /select\(includeHubProduct \? 'product_id,hub_product_id,video_id' : 'product_id,video_id'\)/);
});

test("history propagates product and video lookup errors instead of silently dropping records", () => {
  const history = read("../routes/history.tsx");
  assert.match(history, /error: productsError[\s\S]*if \(productsError\) throw productsError/);
  assert.match(history, /error: videosError[\s\S]*if \(videosError\) throw videosError/);
  assert.match(history, /retry: false/);
  assert.match(history, /function withHistoryTimeout<T>\(request: \(signal: AbortSignal\) => Promise<T>\)/);
  assert.match(history, /controller\.abort\(\)/);
  assert.match(history, /\.abortSignal\(signal\)/);
});


test("history has a verified server-side fallback for connected analytics permission drift", () => {
  const history = read("../routes/history.tsx");
  const engagement = read("./engagement.functions.ts");
  assert.match(history, /analyticsError\.code !== "42501"/);
  assert.match(history, /getPersonalHistoryEvents\(\{ data: \{ expectedUserId \} \}\)/);
  assert.match(engagement, /getPersonalHistoryEvents = createServerFn\(\{ method: "POST" \}\)/);
  assert.match(engagement, /\.middleware\(\[requireSupabaseAuth\]\)/);
  assert.match(engagement, /if \(userId !== expectedUserId\)/);
  assert.match(engagement, /\.from\("analytics_events"\)[\s\S]*?\.eq\("user_id", userId\)/);
  assert.match(engagement, /if \(error\) throw error/);
});

test("a genuinely empty history is a valid premium zero state with explicit counters", () => {
  const history = read("../routes/history.tsx");
  assert.match(history, /items\.length === 0/);
  assert.match(history, /Seu histórico está vazio/);
  assert.match(history, /Descobertas salvas/);
  assert.match(history, /Produtos/);
  assert.match(history, /Vídeos/);
  assert.match(history, /items\.filter\(\(item\) => item\.product \|\| item\.hubProduct\)\.length/);
  assert.match(history, /items\.filter\(\(item\) => item\.video\)\.length/);
});

test("alerts separates session verification failure from a signed-out account", () => {
  const alerts = read("../routes/alerts.tsx");
  assert.match(alerts, /const \[sessionError, setSessionError\] = useState\(false\)/);
  assert.match(alerts, /if \(sessionError\)/);
  assert.match(alerts, /Não foi possível verificar sua sessão/);
  assert.match(alerts, /data-rubi-page="alerts"/);
  assert.doesNotMatch(alerts, /reveal-on-scroll/);
  assert.match(alerts, /function withPageTimeout<T>/);
  assert.match(alerts, /withPageTimeout\(getAlertsFn\(\)/);
  assert.match(alerts, /withPageTimeout\(getNotifsFn\(\)/);
  assert.match(alerts, /retry: false/);
  assert.match(alerts, /alertsError \?/);
  assert.match(alerts, /notificationsError \?/);
  assert.match(alerts, /refetchAlerts\(\)/);
  assert.match(alerts, /refetchNotifications\(\)/);
});
