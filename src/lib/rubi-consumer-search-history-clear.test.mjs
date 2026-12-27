import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(new URL("../../supabase/migrations/20261226120000_rubi_consumer_search_history_delete_policy.sql", import.meta.url), "utf8");
const search = readFileSync(new URL("../components/search/InstantSearch.tsx", import.meta.url), "utf8");

test("search history deletion is limited to the authenticated owner", () => {
  assert.match(migration, /ALTER TABLE public\.search_history ENABLE ROW LEVEL SECURITY/);
  assert.match(migration, /FOR DELETE[\s\S]*?TO authenticated[\s\S]*?USING \(auth\.uid\(\) = user_id\)/);
  assert.match(migration, /REVOKE DELETE ON TABLE public\.search_history FROM PUBLIC, anon/);
  assert.match(migration, /GRANT DELETE ON TABLE public\.search_history TO authenticated/);
});

test("consumer can clear only their own saved search history with accessible feedback", () => {
  assert.match(search, /from\("search_history"\)\.delete\(\)\.eq\("user_id", userId\)/);
  assert.match(search, /Limpar histórico de buscas/);
  assert.match(search, /Histórico de buscas limpo/);
  assert.match(search, /role="status"/);
  assert.match(search, /role="alert"/);
});
