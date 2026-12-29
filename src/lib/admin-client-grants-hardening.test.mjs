import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(
  new URL("../../supabase/migrations/20261229123000_revoke_unsafe_browser_table_privileges.sql", import.meta.url),
  "utf8",
);

test("revokes non-browser table privileges from anon and authenticated", () => {
  assert.match(migration, /revoke truncate, references, trigger, maintain on table/i);
  assert.match(migration, /from public, anon, authenticated/i);
  assert.match(migration, /c\.relkind in \('r', 'p'\)/i);
});

test("hardens default privileges for both observed public-schema creators", () => {
  assert.match(migration, /alter default privileges for role postgres in schema public[\s\S]*?revoke truncate, references, trigger, maintain on tables[\s\S]*?from public, anon, authenticated/i);
  assert.match(migration, /alter default privileges for role supabase_admin in schema public[\s\S]*?revoke truncate, references, trigger, maintain on tables[\s\S]*?from public, anon, authenticated/i);
});

test("migration verifies current and future browser privilege boundaries", () => {
  assert.match(migration, /has_table_privilege\('anon', c\.oid, 'TRUNCATE'\)/i);
  assert.match(migration, /has_table_privilege\('authenticated', c\.oid, 'MAINTAIN'\)/i);
  assert.match(migration, /pg_default_acl[\s\S]*?Unsafe browser default table privileges remain/i);
});

test("does not replace RLS or remove ordinary DML grants in this focused hardening", () => {
  assert.doesNotMatch(migration, /disable row level security|drop policy/i);
  assert.doesNotMatch(migration, /revoke (all|select|insert|update|delete)/i);
  assert.match(migration, /RLS does not protect TRUNCATE/i);
});
