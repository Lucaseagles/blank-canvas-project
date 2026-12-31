import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("support_admin receives only the support-center route through server-side authorization", () => {
  const guards = read("./auth-guards.server.ts");
  const access = read("./admin-route-access.functions.ts");
  const layout = read("../routes/admin.tsx");
  const sidebar = read("../components/admin/AdminSidebar.tsx");
  assert.match(guards, /export const requireSupportRole/);
  assert.match(guards, /_role: "support_admin"/);
  assert.match(access, /\.middleware\(\[requireSupportRole\]\)/);
  assert.match(access, /data\.pathname === "\/admin\/support"/);
  assert.match(layout, /getAdminRouteAccess/);
  assert.match(layout, /if \(!access\.allowed\)/);
  assert.match(layout, /navigate\(\{ to: "\/admin\/support", replace: true \}\)/);
  assert.match(sidebar, /role==="support_admin"\?ADMIN_ROUTES\.filter\(route=>route\.path==="\/admin\/support"\)/);
  assert.match(layout, /role=\{adminRole \?\? "owner"\}/);
});

test("support FAQ, inbox and human replies use the same least-privilege support guard", () => {
  for (const path of ["./admin-support.functions.ts", "./support-faq-admin.functions.ts"]) {
    const api = read(path);
    assert.match(api, /requireSupportRole/);
    assert.doesNotMatch(api, /middleware\(\[requireOwnerRole\]\)/);
  }
  const migration = read("../../supabase/migrations/20261231190000_copy3_p09_append_only_support_replies.sql");
  assert.match(migration, /r\.role IN \('owner', 'support_admin'\)/);
  assert.match(migration, /RUBI_SUPPORT_HUMAN_REPLY_CREATED/);
  assert.match(api, /export const assignAdminSupportConversation/);
  assert.match(api, /export const resolveAdminSupportConversation/);
  assert.match(api, /rubi_assign_support_conversation/);
  assert.match(api, /rubi_resolve_support_conversation/);
  assert.match(migration, /Assignee must be an Owner or Support Admin/);
  assert.match(migration, /resolution_reason = v_reason/);
  assert.match(migration, /RUBI_SUPPORT_CONVERSATION_ASSIGNED/);
  assert.match(migration, /RUBI_SUPPORT_CONVERSATION_RESOLVED/);
  assert.doesNotMatch(access, /commercial_admin/);
});

test("Founding Master can grant support_admin only; commercial_admin remains ungranted", () => {
  const server = read("./rubi-admin-profiles.functions.ts");
  const ui = read("../components/admin/RubiAdminProfilesAdmin.tsx");
  assert.match(server, /data\.grant && data\.role !== "support_admin"/);
  assert.match(ui, /SelectItem value="commercial_admin" disabled/);
  assert.match(ui, /SelectItem value="support_admin"/);
  assert.match(ui, /manage\(targetId, role, true\)/);
  assert.match(ui, /Administrador Comercial permanece bloqueado/);
  assert.match(ui, /Nenhuma conta recebe acesso automaticamente/);
});
