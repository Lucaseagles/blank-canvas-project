import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("P08 notification defaults do not imply an explicit Retention Pulse choice", () => {
  const server = read("./push.functions.ts");
  const hook = read("../hooks/useNotificationPreferences.ts");

  assert.match(server, /push_enabled: true/);
  assert.match(server, /retention_enabled: false/);
  assert.match(server, /retention_choice_at: null/);
  assert.match(server, /frequency_cap_days: 1/);
  assert.match(server, /updated_at: null/);
  assert.match(server, /data\.retention_enabled === true && data\.retention_choice_at !== null/);
  assert.match(hook, /retention_enabled: false/);
  assert.match(hook, /retention_choice_at: null/);
});

test("P08 preference writes are authenticated, partial, and timestamp explicit Retention choices", () => {
  const server = read("./push.functions.ts");
  assert.match(server, /middleware\(\[requireSupabaseAuth\]\)/);
  assert.match(server, /const \{ supabaseAdmin \} = await import\("@\/integrations\/supabase\/client\.server"\)/);
  assert.match(server, /retention_choice_at: updatedAt/);
  assert.match(server, /data\.push_enabled !== undefined/);
  assert.match(server, /data\.retention_enabled !== undefined/);
  assert.match(server, /data\.frequency_cap_days !== undefined/);
  assert.match(server, /data\.retention_enabled \?\? false/);
  const writeBlock = server.slice(server.indexOf("export const updateNotificationPreferences"), server.indexOf("export const getNotificationPreferences"));
  assert.match(writeBlock, /const \{ userId \} = context/);
  assert.match(writeBlock, /updateProvidedFields = \(\) => supabaseAdmin/);
  assert.doesNotMatch(writeBlock, /const \{ supabase, userId \} = context/);
  assert.match(server, /code !== "23505"/);
  assert.match(server, /concurrentUpdate/);
  assert.match(server, /z\.coerce\.number\(\)\.int\(\)\.min\(0\)\.max\(30\)/);
  assert.match(server, /user_id: userId/);
});

test("P08 consumer profile keeps notification, Retention and social proof controls separate", () => {
  const profile = read("../routes/profile.tsx");
  assert.match(profile, /updateSocialProofOptOut/);
  assert.match(profile, /useNotificationPreferences/);
  assert.match(profile, /O registro de atualização é compartilhado pelo conjunto de preferências/);
  assert.match(profile, /não identifica quais opções foram alteradas individualmente/);
  assert.match(profile, /Um registro existente não comprova escolha específica para cada opção/);
});

test("P08 preference audit reflects the current false-by-default Retention semantics", () => {
  const audit = read("../../docs/notifications/copy-3-p08-preference-semantics-audit.md");
  for (const phrase of [
    "push_enabled=true",
    "retention_enabled=false",
    "retention_choice_at=null",
    "escolha explícita para Retention Pulse",
    "Não converter Push/Retention em consentimento geral de analytics",
    "Não misturar prova social, WhatsApp, Push e Retention",
    "Não escrever em produção ou staging",
    "Não executar replay/runtime nesta Copy sem autorização explícita do Owner",
  ]) assert.ok(audit.includes(phrase), "missing P08 preference audit contract: " + phrase);
});
