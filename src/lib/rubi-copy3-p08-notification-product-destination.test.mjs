import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("P08 product notifications resolve to the canonical product route instead of a title search", () => {
  const api = read("./engagement.functions.ts");
  const route = read("../routes/alerts.tsx");
  assert.match(api, /\.from\("notifications"\)[\s\S]*?select\("id,user_id,type,title,body,product_id,read,created_at,products\(slug\)"\)/);
  assert.match(api, /\.eq\("user_id", userId\)/);
  assert.match(route, /notif\.product_id && notif\.products\?\.slug/);
  assert.match(route, /Link to="\/product\/\$slug" params=\{\{ slug: notif\.products\.slug \}\}/);
  assert.match(route, /Produto indisponível/);
  assert.doesNotMatch(route, /Link to="\/search" search=\{\{ q: notif\.title \}\}/);
  assert.match(route, /function notificationCategoryLabel\(type: unknown\)/);
  assert.match(route, /case "price_alert":[\s\S]*?return "Produtos e ofertas"/);
  assert.match(route, /case "content_affinity":[\s\S]*?return "Conteúdos"/);
  assert.match(route, /case "retention":[\s\S]*?return "Descobertas RUBI"/);
  assert.match(route, /notificationCategoryLabel\(notif\.type\)/);
  assert.match(route, /return "Atualização"/);
});
