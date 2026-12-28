import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("legacy Social Proof editor uses the shared atomic Owner settings RPC", () => {
  const api = read("./social-proof.functions.ts");
  const settings = read("./admin-settings.functions.ts");
  const ui = read("../routes/admin/social-proof.tsx");
  const sql = read("../../supabase/migrations/20261120230000_rubi_social_proof_settings_allowlist.sql");
  const update = api.slice(api.indexOf("export const updateSocialProofConfig"), api.indexOf("export const updateSocialProofOptOut"));
  assert.match(update, /middleware\(\[requireOwnerRole\]\)/);
  assert.match(update, /rpc\("rubi_update_admin_setting_audited"/);
  assert.match(update, /p_source:"social_proof_config"/);
  assert.match(update, /p_actor:context\.userId/);
  assert.match(update, /p_expected:data\.expected/);
  assert.doesNotMatch(update, /\.from\("social_proof_config"\)\.update\(/);
  assert.match(ui, /patch: formData, expected: config/);
  assert.match(ui, /show_location: \(config as any\)\.show_location/);
  assert.match(settings, /"min_interval_seconds", "recency_window_minutes"/);
  assert.match(sql, /when 'social_proof_config' then array/);
  assert.match(sql, /'min_interval_seconds','recency_window_minutes'/);
  assert.match(sql, /Configuration changed; reload before saving/);
  assert.match(sql, /for update/);
  assert.match(sql, /RUBI_ADMIN_SETTING_UPDATED/);
  assert.match(sql, /values_redacted/);
  assert.match(sql, /to service_role/);
});

test("Social Proof public reads, user opt-out and analytics remain separate from Owner config writes", () => {
  const api = read("./social-proof.functions.ts");
  assert.match(api, /getSocialProofEvents/);
  assert.match(api, /getSocialProofPublicConfig/);
  assert.match(api, /updateSocialProofOptOut/);
  assert.match(api, /requireSupabaseAuth/);
  assert.match(api, /getAggregatedSocialProof/);
});

test("public Social Proof read enforces account opt-out before returning events", () => {
  const api = read("./social-proof.functions.ts");
  const sql = read("../../supabase/migrations/20261202180000_rubi_social_proof_optout_read_boundary.sql");
  const smoke = read("../../scripts/rubi-local-social-proof-optout-smoke.sql");
  const reader = api.slice(api.indexOf("export const getSocialProofEvents"), api.indexOf("export const getSocialProofPublicConfig"));
  const optOut = api.slice(api.indexOf("export const updateSocialProofOptOut"), api.indexOf("export const getAggregatedSocialProof"));
  assert.match(reader, /rpc\("rubi_get_social_proof_events"/);
  assert.doesNotMatch(reader, /from\("analytics_events"\)/);
  assert.match(optOut, /upsert\(\{user_id:context\.userId,show_in_social_proof:data\.enabled\}/);
  assert.match(sql, /ADD COLUMN IF NOT EXISTS show_in_social_proof boolean NOT NULL DEFAULT true/i);
  assert.match(sql, /SECURITY INVOKER/i);
  assert.match(sql, /e\.user_id IS NOT NULL/i);
  assert.match(sql, /COALESCE\(preference\.show_in_social_proof, true\)/i);
  assert.match(sql, /FROM public\.user_badges/i);
  assert.match(sql, /FROM public\.referral_events/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.rubi_get_social_proof_events/i);
  assert.match(sql, /TO service_role/i);
  assert.match(smoke, /opt-out event leaked into public Social Proof/i);
  assert.match(smoke, /anonymous event without an account preference must be excluded/i);
  assert.match(smoke, /ROLLBACK;/);
});

test("referral Social Proof requires both participants to allow sharing", () => {
  const sql = read("../../supabase/migrations/20261202180000_rubi_social_proof_optout_read_boundary.sql");
  assert.match(sql, /invited_preference\.user_id = re\.invited_user_id/);
  assert.match(sql, /referrer_preference\.user_id = referral\.referrer_user_id/);
  assert.match(sql, /COALESCE\(invited_preference\.show_in_social_proof, true\)/);
  assert.match(sql, /COALESCE\(referrer_preference\.show_in_social_proof, true\)/);
  assert.match(sql, /re\.invited_user_id IS NOT NULL/);
});

test("aggregated counters use a server-only RPC that applies the Social Proof opt-out", () => {
  const api = read("./social-proof.functions.ts");
  const sql = read("../../supabase/migrations/20261226123000_rubi_social_proof_aggregate_optout.sql");
  const aggregator = api.slice(api.indexOf("export const getAggregatedSocialProof"));
  assert.match(aggregator, /rpc\("rubi_get_aggregated_social_proof_counts"/);
  assert.doesNotMatch(aggregator, /from\("analytics_events"\)/);
  assert.match(sql, /SECURITY DEFINER/i);
  assert.match(sql, /e\.user_id IS NOT NULL/i);
  assert.match(sql, /COALESCE\(preference\.show_in_social_proof, true\)/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.rubi_get_aggregated_social_proof_counts/i);
  assert.match(sql, /TO service_role/i);
});


test("consumer Social Proof uses no continuous pulse animation", () => {
  const component = read("../components/AggregatedSocialProof.tsx");
  assert.doesNotMatch(component, /animate-pulse/);
});

test("consumer Social Proof reports the configured time window and event-count semantics accurately", () => {
  const component = read("../components/AggregatedSocialProof.tsx");
  assert.match(component, /Math\.ceil\(windowHours \/ 24\)/);
  assert.doesNotMatch(component, /esta semana/);
  assert.match(component, /eventos de favorito/);
});
