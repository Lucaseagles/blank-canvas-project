import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("P08 notification preference defaults and write boundaries remain explicit", () => {
  const server = read("./push.functions.ts");
  const hook = read("../hooks/useNotificationPreferences.ts");
  const profile = read("../routes/profile.tsx");
  const audit = read("../../docs/notifications/copy-3-p08-preference-semantics-audit.md");

  assert.ok(server.includes(".middleware([requireSupabaseAuth])"));
  assert.ok(server.includes("push_enabled: true"));
  assert.ok(server.includes("retention_enabled: true"));
  assert.ok(server.includes("frequency_cap_days: 1"));
  assert.ok(server.includes("updated_at: null"));
  assert.ok(server.includes("z.number().int().min(0).max(30)"));
  assert.ok(server.includes("user_id: userId"));
  assert.ok(server.includes("data.push_enabled ?? current?.push_enabled ?? true"));

  assert.ok(hook.includes("push_enabled: true"));
  assert.ok(hook.includes("retention_enabled: true"));
  assert.ok(hook.includes("hadSubscription"));
  assert.ok(hook.includes("webPush.unsubscribe()"));
  assert.ok(profile.includes("updateSocialProofOptOut"));
  assert.ok(profile.includes("useNotificationPreferences"));
  assert.ok(profile.includes("O registro de atualização é compartilhado pelo conjunto de preferências"));
  assert.ok(profile.includes("não identifica quais opções foram alteradas individualmente"));
  assert.ok(profile.includes("Um registro existente não comprova escolha específica para cada opção"));

  for (const phrase of [
    "Default técnico; não comprova escolha explícita",
    "Decisão formal sobre o default true",
    "Não converter esses controles em consentimento geral de analytics",
    "Não misturar prova social, WhatsApp, Push e Retention",
    "Não escrever em produção ou staging",
    "sem replay/runtime nesta Copy",
  ]) assert.ok(audit.includes(phrase), `missing P08 audit contract: ${phrase}`);
});
