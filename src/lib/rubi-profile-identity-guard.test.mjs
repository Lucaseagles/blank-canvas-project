import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const migration = readFileSync(new URL("../../supabase/migrations/20260922005336_d46a1b61-fdba-47d0-ae4f-77a4c51a8f0d.sql", import.meta.url), "utf8");
const triggerMigration = readFileSync(new URL("../../supabase/migrations/20260826030832_081214de-65bb-4f27-ada5-9e39babfcafa.sql", import.meta.url), "utf8");
const adminMigration = readFileSync(new URL("../../supabase/migrations/20260909001332_bfe38b06-238c-4983-91b5-08671bc4b254.sql", import.meta.url), "utf8");
const copy3AdminAuthMigration = readFileSync(new URL("../../supabase/migrations/20261231230000_copy3_p07_admin_email_confirmation_status.sql", import.meta.url), "utf8");

function getFunctionDefinition(sql, name) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = sql.match(new RegExp(
    "CREATE\\s+OR\\s+REPLACE\\s+FUNCTION\\s+public\\." + escapedName + "\\s*\\([\\s\\S]*?\\$function\\$;",
    "i",
  ));
  assert.ok(match, `Expected public.${name} function definition`);
  return match[0];
}

test("profile trigger prevents self-service changes to protected identity and referral fields", () => {
  for (const field of ["user_id", "role", "is_banned", "current_tier_id", "total_referrals"]) {
    assert.match(migration, new RegExp("NEW\\." + field + "\\s+IS DISTINCT FROM OLD\\." + field, "i"), field + " must be immutable to ordinary users");
  }
  assert.match(migration, /auth\.uid\(\)\s+IS NULL\s+OR\s+public\.has_role\(auth\.uid\(\),\s*'owner'\)/i);
  assert.match(triggerMigration, /CREATE TRIGGER tr_prevent_profile_role_change[\s\S]*?BEFORE UPDATE ON public\.profiles[\s\S]*?EXECUTE FUNCTION public\.prevent_profile_role_change\(\)/i);
});

test("administrative ban operation is owner-gated, audited and server-only", () => {
  const banFunction = getFunctionDefinition(adminMigration, "admin_set_profile_banned");
  assert.match(banFunction, /auth\.uid\(\)\s+is not null and not public\.has_role\(auth\.uid\(\),'owner'\)/i);
  assert.match(banFunction, /USER_BAN_STATUS_CHANGED/);
  assert.match(adminMigration, /REVOKE EXECUTE ON FUNCTION public\.admin_set_profile_banned\(uuid, boolean, uuid\) FROM PUBLIC, anon, authenticated/i);
  assert.match(adminMigration, /GRANT EXECUTE ON FUNCTION public\.admin_set_profile_banned\(uuid, boolean, uuid\) TO service_role/i);
});

test("administrative user listing and count RPCs enforce owner checks inside their own definitions", () => {
  const functions = [
    {name: "admin_count_users", signature: "admin_count_users(text, boolean)"},
    {name: "admin_list_users", signature: "admin_list_users(integer, integer, text, boolean)"},
  ];

  for (const fn of functions) {
    const definition = getFunctionDefinition(adminMigration, fn.name);
    assert.match(definition, /auth\.uid\(\)\s+IS NOT NULL AND NOT public\.has_role\(auth\.uid\(\),\s*'owner'\)/i, fn.name + " must enforce owner authorization in its own body");
    assert.match(adminMigration, new RegExp("REVOKE EXECUTE ON FUNCTION public\\." + fn.signature.replace(/[()]/g, "\\$&") + " FROM PUBLIC, anon, authenticated", "i"));
    assert.match(adminMigration, new RegExp("GRANT EXECUTE ON FUNCTION public\\." + fn.signature.replace(/[()]/g, "\\$&") + " TO service_role", "i"));
  }
});

test("Copy3 P07 Owner administration displays Auth email confirmation from the canonical admin user RPC", () => {
  const definition = getFunctionDefinition(copy3AdminAuthMigration, "admin_list_users");
  const api = readFileSync(new URL("./admin-users.functions.ts", import.meta.url), "utf8");
  const page = readFileSync(new URL("../routes/admin/users.tsx", import.meta.url), "utf8");
  const types = readFileSync(new URL("../integrations/supabase/types.ts", import.meta.url), "utf8");

  assert.match(definition, /RETURNS TABLE\([\s\S]*?email_confirmed_at timestamptz[\s\S]*?is_banned boolean/i);
  assert.match(definition, /u\.email_confirmed_at/);
  assert.match(definition, /SECURITY DEFINER/);
  assert.match(definition, /SET search_path = ''/);
  assert.match(definition, /public\.has_role\(auth\.uid\(\), 'owner'\)/);
  assert.match(copy3AdminAuthMigration, /REVOKE ALL ON FUNCTION public\.admin_list_users\(integer, integer, text, boolean\)[\s\S]*FROM PUBLIC, anon, authenticated/);
  assert.match(copy3AdminAuthMigration, /GRANT EXECUTE ON FUNCTION public\.admin_list_users\(integer, integer, text, boolean\)[\s\S]*TO service_role/);
  assert.match(api, /requireOwnerRole/);
  assert.match(api, /email_confirmed_at: string \| null/);
  assert.match(page, /Confirmação de e-mail/);
  assert.match(page, /user\.email_confirmed_at/);
  assert.match(page, /Não confirmado/);
  assert.match(types, /email_confirmed_at: string \| null/);
});

test("Copy3 P07 sensitive account restrictions require and audit an Owner justification", () => {
  const definition = getFunctionDefinition(copy3AdminAuthMigration, "admin_set_profile_banned");
  const api = readFileSync(new URL("./admin-users.functions.ts", import.meta.url), "utf8");
  const page = readFileSync(new URL("../routes/admin/users.tsx", import.meta.url), "utf8");
  const types = readFileSync(new URL("../integrations/supabase/types.ts", import.meta.url), "utf8");

  assert.match(definition, /p_reason text/);
  assert.match(definition, /char_length\(normalized_reason\) NOT BETWEEN 1 AND 1000/);
  assert.match(definition, /FOR UPDATE/);
  assert.match(definition, /v_actor IS NULL OR NOT EXISTS[\s\S]*?r\.role::text = 'owner'/);
  assert.match(definition, /auth\.uid\(\) IS NOT NULL AND auth\.uid\(\) IS DISTINCT FROM v_actor/);
  assert.match(definition, /v_old_value IS NOT DISTINCT FROM p_banned/);
  assert.match(definition, /v_entity_id_type = 'uuid'/);
  assert.match(definition, /v_entity_id_type = 'text'/);
  assert.match(definition, /USER_BAN_STATUS_CHANGED/);
  assert.match(definition, /jsonb_build_object\('is_banned', p_banned, 'reason', normalized_reason\)/);
  assert.match(copy3AdminAuthMigration, /REVOKE ALL ON FUNCTION public\.admin_set_profile_banned\(uuid, boolean, text, uuid\)[\s\S]*FROM PUBLIC, anon, authenticated/);
  assert.match(copy3AdminAuthMigration, /GRANT EXECUTE ON FUNCTION public\.admin_set_profile_banned\(uuid, boolean, text, uuid\)[\s\S]*TO service_role/);
  assert.match(api, /reason: z\.string\(\)\.trim\(\)\.min\(1\)\.max\(1000\)/);
  assert.match(api, /p_reason: data\.reason/);
  assert.match(page, /Justificativa obrigatória/);
  assert.match(page, /disabled=\{!pendingChange\|\|!reason\.trim\(\)\|\|mutation\.isPending\}/);
  assert.match(types, /p_reason: string/);
});
