import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("P07 data-rights inventory distinguishes profile controls from complete export and erasure", () => {
  const profile = read("../routes/profile.tsx");
  const exportRoute = read("../routes/admin/products.export.tsx");
  const exportLib = read("./supabase/importExport.ts");
  const profileGrants = read("../../supabase/migrations/20261118001747_rubi_profile_privilege_hardening_sprint234.sql");
  const searchDelete = read("../../supabase/migrations/20261226120000_rubi_consumer_search_history_delete_policy.sql");
  const inventory = read("../../docs/privacy/copy-3-p07-consumer-data-rights-inventory.md");

  assert.ok(profile.includes('from("profiles")'));
  assert.ok(profile.includes('from("user_preferences")'));
  assert.ok(profile.includes('from("user_interests")'));
  assert.ok(profile.includes('trackEvent("PREFERENCE_UPDATED"'));
  assert.ok(exportRoute.includes("exportProductsToCSV"));
  assert.ok(exportLib.includes('select("id,title,description,current_price'));
  assert.ok(profileGrants.includes("grant update ("));
  assert.ok(searchDelete.includes("Users can delete own search history"));
  assert.ok(searchDelete.includes("auth.uid() = user_id"));

  for (const phrase of [
    "Não exporta dados pessoais de um consumidor",
    "não deve ser descrita como “limpar todos os dados”",
    "Não comprovado",
    "Não adicionar botão “excluir conta”",
    "Não criar banco/branch descartável nem executar replay",
  ]) assert.ok(inventory.includes(phrase), `missing P07 data-rights guardrail: ${phrase}`);
});
