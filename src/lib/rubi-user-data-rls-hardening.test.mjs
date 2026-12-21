import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("legacy public user-interest and favorites policies are removed without breaking authenticated ownership", () => {
  const migration = read("../../supabase/migrations/20261127235900_rubi_user_data_rls_policy_hardening.sql");
  const smoke = read("../../scripts/rubi-local-user-data-rls-hardening-smoke.sql");
  const engagement = read("./engagement.functions.ts");
  const personalization = read("./personalization.functions.ts");
  const catalog = read("../../scripts/rubi-local-admin-audit-catalog.sql");

  assert.match(migration, /drop policy if exists "Anyone can insert user_interests"/i);
  assert.match(migration, /drop policy if exists "Anyone can update their interests"/i);
  assert.match(migration, /drop policy if exists "Anyone can insert favorites"/i);
  assert.match(migration, /revoke insert, update, delete on table public\.user_interests from public, anon/i);
  assert.match(migration, /revoke insert, update, delete on table public\.favorites from public, anon/i);
  assert.match(migration, /Users can manage their own interests/);
  assert.match(migration, /Users can manage their own favorites/);
  assert.match(migration, /auth\.uid\(\).*user_id/s);

  for (const evidence of [
    "Authenticated user inserted an interest for another profile",
    "Authenticated user updated another profile interest",
    "Authenticated user inserted a favorite for another profile",
    "Authenticated user updated another profile favorite",
    "Anonymous client wrote user_interests",
    "Anonymous client wrote favorites",
    "Authenticated user could not insert own interest",
    "Authenticated user could not insert own favorite",
  ]) assert.ok(smoke.includes(evidence), evidence);

  assert.match(engagement, /middleware\(\[requireSupabaseAuth\]\)/);
  assert.match(engagement, /user_id: userId, product_id: productId/);
  assert.match(personalization, /await verifyOptionalUser\(userId\)/);
  assert.match(personalization, /rpc\("record_consumer_interest_signal"/);
  assert.doesNotMatch(personalization, /\.from\("user_interests"\)\s*\.(insert|update|upsert|delete)/);
  assert.match(catalog, /unrestricted_public_write_policies/);
  assert.match(catalog, /coalesce\(p\.qual, ''\)/);
  assert.match(catalog, /coalesce\(p\.with_check, ''\)/);
});

test("consumer interest RPC stays server-only and feed ranking remains consent-first", () => {
  const migration = read("../../supabase/migrations/20261220130000_atomic_consumer_interest_score.sql");
  const server = read("./personalization.server.ts");
  const personalization = read("./personalization.functions.ts");

  assert.ok(migration.includes("security invoker"));
  assert.ok(migration.includes("revoke all on function public.record_consumer_interest_signal"));
  assert.ok(migration.includes("from anon, authenticated"));
  assert.ok(migration.includes("to service_role"));
  assert.ok(migration.includes("insert into public.analytics_events"));
  assert.ok(migration.includes("insert into public.user_interests"));
  assert.ok(server.includes("authorization"));
  assert.ok(server.includes("client.auth.getClaims(token)"));
  assert.ok(server.includes("data?.claims?.sub !== userId"));
  assert.ok(personalization.includes("await verifyOptionalUser(userId"));
  assert.ok(personalization.includes('rpc("record_consumer_interest_signal"'));
  assert.ok(personalization.includes("preferred_categories"));
  assert.ok(!personalization.includes('from("user_interests")'));
});
