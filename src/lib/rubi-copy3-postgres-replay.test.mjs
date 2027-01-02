import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const workflow = read("../../.github/workflows/rubi-copy3-postgres-replay.yml");
const auditWorkflow = read("../../.github/workflows/rubi-production-schema-audit.yml");
const script = read("../../scripts/rubi-copy3-postgres-replay.mjs");

test("Copy3 replay uses a plain PostgreSQL 17.6 GitHub service, not disposable Supabase", () => {
  assert.match(workflow, /image: postgres:17\.6/);
  assert.doesNotMatch(workflow, /supabase\/setup-cli|supabase start|supabase stop/i);
  assert.match(workflow, /RUBI_REPLAY_DATABASE_URL/);
  assert.match(workflow, /RUBI_PRODUCTION_READONLY_DB_URL/);
  assert.match(workflow, /workflow_dispatch/);
});

test("Copy3 replay dumps production schema only in read-only mode and never uploads it", () => {
  assert.match(script, /default_transaction_read_only=on/);
  assert.match(script, /PGSSLMODE/);
  assert.match(script, /docker/);
  assert.match(script, /postgres:17\.6/);
  assert.doesNotMatch(workflow, /apt-get/);
  assert.match(workflow, /docker run --rm --network host postgres:17\.6 psql/);
  assert.match(script, /--schema-only/);
  assert.match(script, /--schema=public/);
  assert.match(script, /--no-owner/);
  assert.doesNotMatch(script, /--no-privileges/);
  assert.match(script, /productionRoleNames/);
  assert.match(script, /roleBootstrap/);
  assert.match(script, /productionWritten: false/);
  assert.match(script, /productionRowsExported: false/);
  assert.match(script, /productionSchemaDumpUploaded: false/);
  assert.match(script, /supabaseLocalStarted: false/);
  assert.match(script, /disposableSupabaseBranchCreated: false/);
  assert.match(workflow, /rubi-copy3-postgres-replay\.json/);
  assert.doesNotMatch(workflow, /rubi-copy3-production-public-schema\.sql/);
});

test("Copy3 replay consumes the single ordered migration list from the production audit", () => {
  assert.match(script, /requiredCopy3MigrationVersions/);
  assert.match(script, /new Set\(versions\)/);
  assert.match(script, /versions\.join\(","\) !== \[\.\.\.versions\]\.sort\(\)\.join\(","\)/);
  const block = auditWorkflow.match(/const requiredCopy3MigrationVersions=\[([\s\S]*?)\];/)?.[1] ?? "";
  const versions = [...block.matchAll(/"(\d{14})"/g)].map(match => match[1]);
  assert.equal(versions.length, 20);
  assert.equal(new Set(versions).size, versions.length);
  assert.deepEqual(versions, [...versions].sort());
});

test("Copy3 replay applies migrations sequentially and validates resulting schema/security contracts", () => {
  assert.match(script, /run\("psql", \[localUrl, "-X", "-v", "ON_ERROR_STOP=1", "-f", file\]\)/);
  assert.match(script, /missing_columns/);
  assert.match(script, /missing_policies/);
  assert.match(script, /missing_functions/);
  assert.match(script, /missing_roles/);
  assert.match(script, /maintenance_privileges/);
  assert.match(script, /anon_privacy_writes/);
  assert.match(script, /admin_tables_readable/);
  assert.match(script, /authenticated_analytics_writes/);
  assert.match(script, /replay_and_schema_contracts_passed/);
});
