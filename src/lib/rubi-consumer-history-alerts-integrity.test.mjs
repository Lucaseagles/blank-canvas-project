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

test("history propagates product and video lookup errors instead of silently dropping records", () => {
  const history = read("../routes/history.tsx");
  assert.match(history, /error: productsError[\s\S]*if \(productsError\) throw productsError/);
  assert.match(history, /error: videosError[\s\S]*if \(videosError\) throw videosError/);
  assert.match(history, /retry: false/);
  assert.match(history, /function withHistoryTimeout<T>\(request: \(signal: AbortSignal\) => Promise<T>\)/);
  assert.match(history, /controller\.abort\(\)/);
  assert.match(history, /\.abortSignal\(signal\)/);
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
});

test("Achadinhos remains visible without the global reveal observer", () => {
  const products = read("../routes/products.tsx");
  assert.match(products, /data-rubi-page="products"/);
  assert.doesNotMatch(products, /reveal-on-scroll/);
});
