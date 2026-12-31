import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("P08 admin notification reads are protected by the server-side Owner guard", () => {
  const api = read("./notification-intelligence.functions.ts");
  for (const name of ["listNotificationTemplatesAdmin", "listNotificationHistoryAdmin"]) {
    const start = api.indexOf(`export const ${name}`);
    assert.ok(start >= 0, `missing server function ${name}`);
    const next = api.indexOf("\nexport const ", start + 1);
    const block = api.slice(start, next < 0 ? undefined : next);
    assert.match(block, /createServerFn\(\{ method: "GET" \}\)/);
    assert.match(block, /\.middleware\(\[requireOwnerRole\]\)/);
    assert.match(block, /supabaseAdmin/);
  }
});

test("admin template and history components do not read notification tables from the browser", () => {
  const templates = read("../admin/notifications/NotificationTemplates.tsx");
  const history = read("../admin/notifications/NotificationHistory.tsx");
  assert.match(templates, /useServerFn\(listNotificationTemplatesAdmin\)/);
  assert.match(history, /useServerFn\(listNotificationHistoryAdmin\)/);
  assert.doesNotMatch(templates, /listNotificationTemplates\(/);
  assert.doesNotMatch(history, /listNotificationHistory\(/);
  assert.doesNotMatch(templates, /supabase\.from\(/);
  assert.doesNotMatch(history, /supabase\.from\(/);
  assert.match(templates, /Prévia do modelo/);
  assert.match(templates, /esta prévia não envia uma notificação/);
  assert.match(templates, /Ativar ou desativar um modelo não dispara mensagens/);
});

test("notification admin readers expose only the fields needed by the existing screens and bound result size", () => {
  const api = read("./notification-intelligence.functions.ts");
  assert.match(api, /select\("id,type,template,is_active,updated_at"\)/);
  assert.match(api, /\.order\("type", \{ ascending: true \}\)[\s\S]*?\.limit\(200\)/);
  assert.match(api, /select\("id,type,status,sent_at"\)/);
  assert.match(api, /\.order\("sent_at", \{ ascending: false \}\)[\s\S]*?\.limit\(100\)/);
});

test("history UI does not present an internal status as proof of provider delivery", () => {
  const history = read("../admin/notifications/NotificationHistory.tsx");
  assert.match(history, /Status registrado/);
  assert.match(history, /não comprova entrega pelo provedor/i);
});
