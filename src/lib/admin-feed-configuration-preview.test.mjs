import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../routes/admin/algorithm-control.tsx", import.meta.url), "utf8");

test("feed mix preview reflects local unsaved drafts without mutating persisted readiness", () => {
  assert.ok(source.includes("mixDrafts"));
  assert.ok(source.includes("draftValue={mixDrafts[key]}"));
  assert.ok(source.includes("onDraftChange={(value) => setMixDrafts"));
  assert.ok(source.includes('hasUnsavedMix ? "Prévia não salva" : "Configuração salva"'));
  assert.ok(source.includes("const engineReady = persistedMixIsBalanced"));
});

test("feed preview uses the canonical three mix dimensions and retains audited saves", () => {
  for (const key of ["relevant_pct", "related_pct", "discovery_pct", "updateAdminSetting", "feed_mix_config"]) {
    assert.ok(source.includes(key), "missing feed configuration element: " + key);
  }
  assert.ok(source.includes("Prévia da distribuição do Feed"));
  assert.ok(source.includes("Parâmetro atualizado e auditado"));
});

test("Feed audit history masks actor identifiers", () => {
  assert.ok(source.includes("maskAdminAuditActor"));
  assert.ok(!source.includes('String(row["actor_email"]'));
});
