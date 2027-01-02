import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("P07 profile rights audit preserves current identity and preference boundaries", () => {
  const profile = read("../routes/profile.tsx");
  const commercialMigration = read("../../supabase/migrations/20261030030000_commercial_profiles.sql");
  const audit = read("../../docs/privacy/copy-3-p07-profile-rights-audit.md");

  assert.ok(profile.includes('from("profiles").select("display_name")'));
  assert.ok(profile.includes('from("user_preferences").select("preferred_categories,preferred_marketplaces")'));
  assert.ok(!profile.includes('from("profiles").select("*")'));
  assert.ok(!profile.includes('from("user_preferences").select("*")'));
  assert.ok(profile.includes('from("profiles").update({ display_name: displayName'));
  assert.ok(profile.includes('from("user_preferences").upsert({ user_id: userId, preferred_categories: selectedCategories, preferred_marketplaces: selectedMarketplaces }'));
  assert.ok(profile.includes('trackEvent("PREFERENCE_UPDATED"'));
  assert.ok(profile.includes('from("user_interests")'));
  assert.ok(profile.includes("updateSocialProofOptOut"));
  assert.ok(profile.includes("useNotificationPreferences"));

  assert.ok(commercialMigration.includes("create table if not exists public.commercial_profiles"));
  assert.ok(commercialMigration.includes("audience in ('consumer','merchant','partner')"));
  assert.ok(commercialMigration.includes("status = 'pending'"));

  for (const phrase of [
    "Exportar cópia integral dos dados",
    "Solicitar exclusão/encerramento",
    "Não comprovado",
    "Não reutilizar opt-in de WhatsApp, push, retenção, prova social",
    "Não adicionar botão inerte",
    "Nenhuma escrita em produção ou staging",
  ]) assert.ok(audit.includes(phrase), `missing P07 audit requirement: ${phrase}`);

  assert.ok(!profile.includes("Excluir minha conta"));
  assert.ok(!profile.includes("Exportar meus dados"));
});
