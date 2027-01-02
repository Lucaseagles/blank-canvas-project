import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("profile and discovery preferences report partial saves without claiming full success", () => {
  const profile = read("../routes/profile.tsx");

  assert.match(profile, /Promise\.allSettled\(\[/);
  assert.match(profile, /from\("profiles"\)[\s\S]*?\.update\(\{ display_name: displayName, updated_at: new Date\(\)\.toISOString\(\) \}\)[\s\S]*?\.select\("user_id"\)[\s\S]*?\.maybeSingle\(\)/);
  assert.match(profile, /from\("user_preferences"\)[\s\S]*?\.upsert\([\s\S]*?onConflict: "user_id"[\s\S]*?\.select\("user_id"\)[\s\S]*?\.maybeSingle\(\)/);

  assert.match(profile, /profileResult\.status === "fulfilled"/);
  assert.match(profile, /preferencesResult\.status === "fulfilled"/);
  assert.match(profile, /if \(!profileSaved && !preferencesSaved\)/);
  assert.match(profile, /return \{ profileSaved, preferencesSaved, profileFailure, preferencesFailure \}/);

  assert.match(profile, /if \(result\.profileSaved\) queryClient\.invalidateQueries\(\{ queryKey: \["profile", userId\] \}\)/);
  assert.match(profile, /if \(result\.preferencesSaved\) queryClient\.invalidateQueries\(\{ queryKey: \["user-preferences", userId\] \}\)/);
  assert.match(profile, /toast\.warning\("Salvamento parcial\./);
  assert.match(profile, /toast\.success\("Perfil e preferências atualizados com sucesso\."/);

  assert.match(profile, /if \(profileSaved && preferencesSaved\)[\s\S]*?try \{[\s\S]*?trackEvent\("PREFERENCE_UPDATED"/);
  assert.match(profile, /trackEvent\("PREFERENCE_UPDATED"\)/);
  assert.doesNotMatch(profile, /trackEvent\("PREFERENCE_UPDATED",\s*\{[\s\S]*?display_name|trackEvent\("PREFERENCE_UPDATED",\s*\{[\s\S]*?categories|trackEvent\("PREFERENCE_UPDATED",\s*\{[\s\S]*?marketplaces/);
  assert.match(profile, /catch \(error\) \{[\s\S]*?Não foi possível registrar o evento de atualização do perfil/);
});
