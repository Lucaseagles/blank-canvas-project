import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(
  new URL("../../supabase/migrations/20261229140000_admin_commercial_support_role_governance.sql", import.meta.url),
  "utf8",
);
const rpcMigration = readFileSync(new URL("../../supabase/migrations/20261229140100_admin_commercial_support_role_rpc.sql", import.meta.url), "utf8");
const guards = readFileSync(new URL("./auth-guards.server.ts", import.meta.url), "utf8");
const types = readFileSync(new URL("../integrations/supabase/types.ts", import.meta.url), "utf8");
const server = readFileSync(new URL("./rubi-admin-profiles.functions.ts", import.meta.url), "utf8");
const component = readFileSync(new URL("../components/admin/RubiAdminProfilesAdmin.tsx", import.meta.url), "utf8");

test("adds separate limited roles without assigning users", () => {
  assert.match(migration, /add value if not exists 'commercial_admin'/i);
  assert.match(migration, /add value if not exists 'support_admin'/i);
  assert.doesNotMatch(migration, /insert into public\.user_roles[\s\S]*?values\s*\([^)]*'commercial_admin'/i);
  assert.doesNotMatch(migration, /values\s*\([^)]*'support_admin'/i);
});

test("only the founding Master can manage limited administrative roles", () => {
  assert.match(rpcMigration, /founding_owner <> p_actor/i);
  assert.match(rpcMigration, /Founding Master authorization required/i);
  assert.match(rpcMigration, /p_role not in[\s\S]*commercial_admin[\s\S]*support_admin/i);
  assert.match(rpcMigration, /Target user must already exist/i);
  assert.match(rpcMigration, /pg_advisory_xact_lock/i);
  assert.match(rpcMigration, /admin_audit_log/i);
});

test("role mutation RPC is unavailable to browser roles", () => {
  assert.match(rpcMigration, /security invoker/i);
  assert.match(rpcMigration, /revoke all on function public\.rubi_manage_admin_profile[\s\S]*from public, anon, authenticated/i);
  assert.match(rpcMigration, /grant execute on function public\.rubi_manage_admin_profile[\s\S]*to service_role/i);
});

test("existing owner-only guard remains the default until each capability is deliberately migrated", () => {
  assert.match(guards, /export const requireOwnerRole/);
  assert.match(guards, /_role:\s*"owner"/);
  assert.match(types, /"commercial_admin"/);
  assert.match(types, /"support_admin"/);
});

test("only the implemented support_admin capability can be granted; commercial_admin remains blocked", () => {
  assert.match(server, /if \(data\.grant\)[\s\S]*Concessão bloqueada/i);
  assert.match(component, /onClick=\\{\\(\\) => manage\\(targetId, role, true\\)\\}/);
  assert.match(component, /Administrador Comercial permanece bloqueado/i);
  assert.match(component, /Nenhuma conta recebe acesso automaticamente/i);
});

test("limited role governance exposes masked audit history for role changes", () => {
  assert.match(component, /entityTypes=\{\["user_role"\]\}/);
  const history = readFileSync(new URL("../components/admin/RubiAdminAuditHistory.tsx", import.meta.url), "utf8");
  assert.match(history, /maskAdminAuditActor/);
  assert.match(history, /summarizeAdminAuditValue/);
});
