import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("support_admin receives only the support-center route through server-side authorization", () => {
  const guards = read("./auth-guards.server.ts");
  const access = read("./admin-route-access.functions.ts");
  const layout = read("../routes/admin.tsx");
  const sidebar = read("../components/admin/AdminSidebar.tsx");
  const matrix = read("../../docs/support/copy3-p09-support-role-capability-matrix.md");
  assert.match(guards, /export const requireSupportRole/);
  assert.match(guards, /_role: "support_admin"/);
  assert.match(access, /\.middleware\(\[requireSupportRole\]\)/);
  assert.match(access, /data\.pathname === "\/admin\/support"/);
  assert.match(layout, /getAdminRouteAccess/);
  assert.match(layout, /if \(!access\.allowed\)/);
  assert.match(layout, /authorizedPath !== pathname/);
  assert.match(layout, /setAuthorizedPath\(pathname\)/);
  assert.match(layout, /navigate\(\{ to: "\/admin\/support", replace: true \}\)/);
  assert.match(sidebar, /role==="support_admin"\?ADMIN_ROUTES\.filter\(route=>route\.path==="\/admin\/support"\)/);
  assert.match(layout, /role=\{adminRole \?\? "owner"\}/);
  assert.doesNotMatch(access, /commercial_admin/);
  assert.ok(matrix.includes("Open `/admin/support` | Allowed | Allowed | Denied"));
  assert.ok(matrix.includes("Read support-scoped audit history | Allowed | Allowed | Denied"));
  assert.ok(matrix.includes("Read global administrative audit | Allowed | Denied | Denied"));
  assert.match(matrix, /Priority levels are not enabled/);
  assert.match(matrix, /No SLA duration or response-time promise/);
});

test("support FAQ, inbox and human replies use the same least-privilege support guard", () => {
  const supportApi = read("./admin-support.functions.ts");
  const faqApi = read("./support-faq-admin.functions.ts");
  const faqRoleMigration = read("../../supabase/migrations/20261231200000_copy3_p09_support_admin_faq_authorization.sql");
  for (const api of [supportApi, faqApi]) {
    assert.match(api, /requireSupportRole/);
    assert.doesNotMatch(api, /middleware\(\[requireOwnerRole\]\)/);
  }
  assert.ok(faqRoleMigration.includes("support_admin"));
  assert.ok(faqRoleMigration.includes("Owner or Support Admin access required"));
  const migration = read("../../supabase/migrations/20261231190000_copy3_p09_append_only_support_replies.sql");
  assert.match(migration, /r\.role IN \('owner', 'support_admin'\)/);
  assert.match(migration, /RUBI_SUPPORT_HUMAN_REPLY_CREATED/);
  assert.match(supportApi, /export const assignAdminSupportConversation/);
  assert.match(supportApi, /export const resolveAdminSupportConversation/);
  assert.match(supportApi, /rubi_assign_support_conversation/);
  assert.match(supportApi, /rubi_resolve_support_conversation/);
  assert.match(migration, /Assignee must be an Owner or Support Admin/);
  assert.match(migration, /resolution_reason = v_reason/);
  assert.match(migration, /RUBI_SUPPORT_CONVERSATION_ASSIGNED/);
  assert.match(migration, /RUBI_SUPPORT_CONVERSATION_RESOLVED/);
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

test("support audit history reuses the existing audit log with support-only scope and minimal actor data", () => {
  const api = read("./admin-support.functions.ts");
  const component = read("../support/SupportAuditHistory.tsx");
  const route = read("../routes/admin/support.tsx");
  assert.match(api, /export const getSupportAuditHistory/);
  assert.match(api, /\.middleware\(\[requireSupportRole\]\)/);
  assert.match(api, /from\("admin_audit_log"\)/);
  assert.match(api, /\.in\("entity_type", \["support_conversation", "support_faq"\]\)/);
  assert.match(api, /\.limit\(100\)/);
  assert.match(api, /row\.entity_id\.slice\(0, 8\)/);
  assert.doesNotMatch(api, /actor_email/);
  const auditReturn = api.slice(api.indexOf("return (data ?? []).map"));
  assert.doesNotMatch(auditReturn, /^\s*(previous_value|new_value)\s*:/m);
  assert.match(api, /assignmentSummary/);
  assert.match(component, /getSupportAuditHistory/);
  assert.match(component, /RUBI_SUPPORT_FAQ_STATUS_CHANGED/);
  assert.match(component, /sem expor IDs internos ou e-mails/);
  assert.match(component, /Ref\./);
  assert.match(component, /entry.assignmentSummary/);
  assert.doesNotMatch(component, /actor_user_id|entity_id|previous_value|new_value/);
  assert.match(route, /useState\("analytics"\)/);
  assert.match(route, /TabsTrigger value="audit"/);
  assert.match(route, /TabsContent value="audit"/);
});
