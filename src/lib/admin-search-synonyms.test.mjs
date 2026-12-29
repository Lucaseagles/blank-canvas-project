import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(new URL("../../supabase/migrations/20261229150000_admin_search_synonyms.sql", import.meta.url), "utf8");
const page = readFileSync(new URL("../routes/admin/search-synonyms.tsx", import.meta.url), "utf8");
const search = readFileSync(new URL("../components/search/InstantSearch.tsx", import.meta.url), "utf8");

test("search synonym source is public-read only and audited for writes", () => {
  assert.match(migration, /alter table public\.search_synonyms enable row level security/i);
  assert.match(migration, /revoke all privileges on table public\.search_synonyms from public, anon, authenticated/i);
  assert.match(migration, /grant select on table public\.search_synonyms to anon, authenticated/i);
  assert.match(migration, /using \(is_active\)/i);
  assert.match(migration, /search_synonyms_unordered_pair_lower_uidx/i);
  assert.match(migration, /least\(lower\(btrim\(term\)\), lower\(btrim\(synonym\)\)\)/i);
  assert.match(migration, /rubi_manage_search_synonym_audited/i);
  assert.match(migration, /revoke all on function public\.rubi_manage_search_synonym_audited[\s\S]*?to service_role/i);
});

test("Marketplace search preserves weighted ranking while expanding active synonyms", () => {
  assert.match(migration, /create or replace function public\.search_products_fuzzy\(search_query text\)/i);
  assert.match(migration, /personalization_weights[\s\S]*?search_relevance[\s\S]*?demand_score[\s\S]*?offer_score/i);
  assert.match(migration, /expanded_queries[\s\S]*?lower\(btrim\(s\.term\)\)[\s\S]*?lower\(btrim\(s\.synonym\)\)/i);
  assert.match(migration, /limit 100/i);
});

test("admin page supports create, edit, activation, deletion and audit history", () => {
  for (const value of ["Nova equivalência", "Editar equivalência", "Ativo na busca", "Excluir esta equivalência", "Histórico de equivalências", "RubiAdminAuditHistory"]) {
    assert.ok(page.includes(value), `missing admin search capability: ${value}`);
  }
});

test("consumer search expands RUBI Store terms using the same active synonym pairs", () => {
  assert.match(search, /getPublicSearchSynonyms/);
  assert.match(search, /expandedSearchTerms/);
  assert.match(search, /instant-rubi-store-catalog/);
});

test("synonym table remains RLS-protected and browser read-only", () => {
  assert.match(migration, /to_tsvector\('portuguese', s\.term\)/i);
  assert.match(migration, /to_tsvector\('portuguese', s\.synonym\)/i);
  assert.match(migration, /Browser write privileges must not exist on search_synonyms/i);
  assert.match(migration, /Active public synonym reads must remain available/i);
});

test("search synonym audit history masks actor identity and limits before-after fields", () => {
  const history = readFileSync(new URL("../components/admin/RubiAdminAuditHistory.tsx", import.meta.url), "utf8");
  assert.match(history, /maskAdminAuditActor/);
  assert.match(history, /summarizeAdminAuditValue/);
  assert.doesNotMatch(page, /actor_email|actor_user_id/);
});

test("search synonym editor previews the active bidirectional consumer rule without fake results", () => {
  assert.ok(page.includes("Prévia da regra de busca"));
  assert.ok(page.includes("amplia a consulta do consumidor nos dois sentidos"));
  assert.ok(page.includes("ranking e a ordenação existentes permanecem intactos"));
  assert.ok(!page.includes("resultados estimados"));
});
