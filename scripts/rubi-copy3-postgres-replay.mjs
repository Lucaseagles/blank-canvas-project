import { spawnSync } from "node:child_process";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

const root = process.env.RUNNER_TEMP ?? "/tmp";
const reportPath = path.join(root, "rubi-copy3-postgres-replay.json");
const localUrl = process.env.RUBI_REPLAY_DATABASE_URL;
const productionUrl = process.env.RUBI_PRODUCTION_READONLY_DB_URL;
const report = {
  schema: "rubi-copy3-postgres-replay/v1",
  postgresTarget: "17.6",
  productionWritten: false,
  productionRowsExported: false,
  productionSchemaDumpUploaded: false,
  supabaseLocalStarted: false,
  disposableSupabaseBranchCreated: false,
  migrationVersions: [],
  appliedVersions: [],
  status: "not_started",
};

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
    env: { ...process.env, ...(options.env ?? {}) },
    ...options,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const message = (result.stderr || result.stdout || "command failed").trim().slice(-5000);
    throw new Error(command + " failed (" + result.status + "): " + message);
  }
  return result.stdout ?? "";
}

function runPg(command, args, mode = "local") {
  const pgOptions = mode === "production"
    ? "-c default_transaction_read_only=on"
    : "-c search_path=public,extensions";
  const sslMode = mode === "production" ? "require" : "disable";
  return run("docker", [
    "run", "--rm", "--network", "host",
    "-v", root + ":/work",
    "-v", process.cwd() + ":/repo:ro",
    "-e", "PGOPTIONS=" + pgOptions,
    "-e", "PGSSLMODE=" + sslMode,
    "postgres:17.6",
    command,
    ...args,
  ]);
}
function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}

async function saveReport() {
  await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n");
}

async function main() {
  if (!productionUrl) throw new Error("Missing RUBI_PRODUCTION_READONLY_DB_URL secret.");
  if (!localUrl) throw new Error("Missing RUBI_REPLAY_DATABASE_URL local service URL.");

  const auditWorkflow = await readFile(".github/workflows/rubi-production-schema-audit.yml", "utf8");
  const versionBlock = auditWorkflow.match(/const requiredCopy3MigrationVersions=\[([\s\S]*?)\];/)?.[1];
  if (!versionBlock) throw new Error("Could not read the single-source Copy3 migration release list.");
  const versions = [...versionBlock.matchAll(/"(\d{14})"/g)].map(match => match[1]);
  if (!versions.length || new Set(versions).size !== versions.length || versions.join(",") !== [...versions].sort().join(",")) {
    throw new Error("Copy3 migration versions must be non-empty, unique and chronologically ordered.");
  }
  report.migrationVersions = versions;

  const productionRolesText = runPg("psql", [
    productionUrl, "-X", "-v", "ON_ERROR_STOP=1", "-At",
    "-c", "select rolname from pg_roles where rolname !~ '^pg_' and rolname <> 'postgres' order by rolname",
  ], "production");
  const productionRoleNames = productionRolesText.trim().split(/\r?\n/).filter(Boolean);
  const quoteIdentifier = value => '"' + value.replace(/"/g, '""') + '"';
  const quoteLiteral = value => "'" + value.replace(/'/g, "''") + "'";
  const roleBootstrap = productionRoleNames.map(name =>
    "DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = " + quoteLiteral(name) +
    ") THEN CREATE ROLE " + quoteIdentifier(name) + " NOLOGIN; END IF; END $$;"
  ).join("\n");
  const dumpPath = path.join(root, "rubi-copy3-production-public-schema.sql");
  runPg("pg_dump", [
    productionUrl,
    "--schema-only",
    "--schema=public",
    "--no-owner",
    "--no-comments",
    "--no-security-labels",
    "--file=/work/" + path.basename(dumpPath),
  ], "production");
  const dump = await readFile(dumpPath, "utf8");
  if (!dump.trim()) throw new Error("Read-only production schema-only dump is empty.");
  report.productionSchemaSha256 = digest(dump);
  report.productionSchemaBytes = Buffer.byteLength(dump);
  report.productionSchemaDumpUploaded = false;

  const bootstrap = String.raw`
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE ROLE supabase_admin NOLOGIN CREATEROLE CREATEDB BYPASSRLS;
CREATE ROLE authenticator NOLOGIN;
CREATE ROLE supabase_auth_admin NOLOGIN;
CREATE ROLE supabase_storage_admin NOLOGIN;
CREATE ROLE supabase_read_only_user NOLOGIN;

CREATE SCHEMA IF NOT EXISTS auth;
CREATE TABLE auth.users (
  id uuid PRIMARY KEY,
  email text,
  phone text,
  email_confirmed_at timestamptz,
  phone_confirmed_at timestamptz,
  confirmed_at timestamptz,
  created_at timestamptz,
  updated_at timestamptz,
  last_sign_in_at timestamptz,
  raw_user_meta_data jsonb,
  raw_app_meta_data jsonb,
  user_metadata jsonb,
  app_metadata jsonb,
  is_anonymous boolean DEFAULT false,
  is_sso_user boolean DEFAULT false,
  banned_until timestamptz
);
CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid
LANGUAGE sql STABLE AS $$ SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE OR REPLACE FUNCTION auth.jwt() RETURNS jsonb
LANGUAGE sql STABLE AS $$ SELECT COALESCE(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb, '{}'::jsonb) $$;
CREATE OR REPLACE FUNCTION auth.role() RETURNS text
LANGUAGE sql STABLE AS $$ SELECT NULLIF(current_setting('request.jwt.claim.role', true), '') $$;
CREATE OR REPLACE FUNCTION auth.email() RETURNS text
LANGUAGE sql STABLE AS $$ SELECT NULLIF(current_setting('request.jwt.claim.email', true), '') $$;

CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

CREATE SCHEMA IF NOT EXISTS storage;
CREATE TABLE storage.buckets (
  id text PRIMARY KEY,
  name text NOT NULL,
  owner uuid,
  owner_id text,
  public boolean DEFAULT false,
  file_size_limit bigint,
  allowed_mime_types text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
CREATE TABLE storage.objects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket_id text,
  name text,
  owner uuid,
  owner_id text,
  metadata jsonb,
  user_metadata jsonb,
  path_tokens text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
CREATE OR REPLACE FUNCTION storage.foldername(name text) RETURNS text[]
LANGUAGE sql IMMUTABLE AS $$ SELECT string_to_array(trim(both '/' from name), '/')[:-1] $$;
CREATE OR REPLACE FUNCTION storage.filename(name text) RETURNS text
LANGUAGE sql IMMUTABLE AS $$ SELECT (string_to_array(trim(both '/' from name), '/'))[array_length(string_to_array(trim(both '/' from name), '/'),1)] $$;
CREATE OR REPLACE FUNCTION storage.extension(name text) RETURNS text
LANGUAGE sql IMMUTABLE AS $$ SELECT reverse(split_part(reverse(name), '.', 1)) $$;

CREATE SCHEMA IF NOT EXISTS vault;
CREATE TABLE vault.decrypted_secrets (
  id uuid,
  name text,
  decrypted_secret text,
  description text
);
CREATE SCHEMA IF NOT EXISTS cron;
CREATE TABLE cron.job (
  jobid bigint,
  schedule text,
  command text,
  nodename text,
  nodeport integer,
  database text,
  username text,
  active boolean,
  jobname text
);
CREATE SCHEMA IF NOT EXISTS net;
CREATE OR REPLACE FUNCTION net.http_post(
  url text, body jsonb DEFAULT NULL, params jsonb DEFAULT NULL,
  headers jsonb DEFAULT NULL, timeout_milliseconds integer DEFAULT NULL
) RETURNS bigint LANGUAGE sql AS $$ SELECT 1::bigint $$;
ALTER DATABASE postgres SET search_path TO public, extensions;
`;
  runPg("psql", [localUrl, "-X", "-v", "ON_ERROR_STOP=1", "-c", bootstrap]);
  if (roleBootstrap.trim()) runPg("psql", [localUrl, "-X", "-v", "ON_ERROR_STOP=1", "-c", roleBootstrap]);
  runPg("psql", [localUrl, "-X", "-v", "ON_ERROR_STOP=1", "-f", "/work/" + path.basename(dumpPath)]);
  report.baselineLoaded = true;

  const migrationDirectory = "supabase/migrations";
  const files = (await readdir(migrationDirectory)).filter(name => name.endsWith(".sql"));
  for (const version of versions) {
    const matches = files.filter(name => name.startsWith(version + "_"));
    if (matches.length !== 1) throw new Error("Expected exactly one SQL file for migration " + version + "; found " + matches.length);
    const file = path.join(migrationDirectory, matches[0]);
    const sql = await readFile(file, "utf8");
    runPg("psql", [localUrl, "-X", "-v", "ON_ERROR_STOP=1", "-f", "/repo/" + file]);
    report.appliedVersions.push(version);
    report.lastAppliedFileSha256 = digest(sql);
  }

  const validationSql = String.raw`
WITH expected_columns(table_name,column_name) AS (
  VALUES
    ('notification_preferences','retention_choice_at'),
    ('support_conversations','assigned_to'),
    ('support_conversations','resolved_at'),
    ('support_conversations','resolved_by'),
    ('support_conversations','resolution_reason'),
    ('campaigns','approval_status'),
    ('campaigns','approved_at'),
    ('campaigns','approved_by')
),
expected_policies(table_name,policy_name) AS (
  VALUES
    ('analytics_events','Users can view their own events'),
    ('search_history','Users can delete own search history'),
    ('notifications','Authenticated users read own notifications'),
    ('notifications','Authenticated users mark own unread notifications as read'),
    ('notification_templates','Owners can manage notification templates'),
    ('notification_logs','Owners can view notification logs'),
    ('notification_preferences','Users read own notification preferences'),
    ('notification_preferences','Users create own notification preferences'),
    ('notification_preferences','Users update own notification preferences'),
    ('support_conversations','Consumers read own support conversations'),
    ('support_conversations','Consumers create own open support conversations'),
    ('support_conversations','Consumers update own open support conversations')
),
expected_functions(signature) AS (
  VALUES
    ('rubi_get_aggregated_social_proof_counts(uuid,timestamp with time zone)'),
    ('rubi_get_consumer_signal_aggregates(uuid)'),
    ('rubi_process_due_campaigns(timestamp with time zone)'),
    ('rubi_create_support_conversation_reply(uuid,text,uuid)'),
    ('rubi_assign_support_conversation(uuid,uuid,uuid)'),
    ('rubi_resolve_support_conversation(uuid,text,uuid)'),
    ('get_notification_intelligence(uuid)'),
    ('admin_list_users(integer,integer,text,boolean)'),
    ('admin_set_profile_banned(uuid,boolean,text,uuid)'),
    ('rubi_manage_admin_profile(uuid,uuid,app_role,boolean)')
),
missing_columns AS (
  SELECT e.table_name||'.'||e.column_name AS item
  FROM expected_columns e
  LEFT JOIN information_schema.columns c
    ON c.table_schema='public' AND c.table_name=e.table_name AND c.column_name=e.column_name
  WHERE c.column_name IS NULL
),
missing_policies AS (
  SELECT e.table_name||'.'||e.policy_name AS item
  FROM expected_policies e
  LEFT JOIN pg_policies p
    ON p.schemaname='public' AND p.tablename=e.table_name AND p.policyname=e.policy_name
  WHERE p.policyname IS NULL
),
missing_functions AS (
  SELECT signature AS item FROM expected_functions
  WHERE to_regprocedure('public.'||signature) IS NULL
),
missing_roles AS (
  SELECT role_name AS item
  FROM (VALUES ('commercial_admin'),('support_admin')) r(role_name)
  WHERE NOT EXISTS (
    SELECT 1 FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace
    JOIN pg_enum e ON e.enumtypid=t.oid
    WHERE n.nspname='public' AND t.typname='app_role' AND e.enumlabel=r.role_name
  )
),
missing_rls AS (
  SELECT table_name AS item
  FROM (VALUES ('analytics_events'),('favorites'),('user_interests'),('search_history'),
               ('notifications'),('notification_preferences'),('support_conversations'),
               ('support_conversation_replies'),('campaigns'),('notification_templates'),('notification_logs')) r(table_name)
  LEFT JOIN pg_class c ON c.oid=to_regclass('public.'||r.table_name)
  WHERE c.oid IS NULL OR NOT c.relrowsecurity
),
legacy_policies AS (
  SELECT tablename||'.'||policyname AS item FROM pg_policies
  WHERE schemaname='public' AND (tablename,policyname) IN (
    ('user_interests','Anyone can insert user_interests'),
    ('user_interests','Anyone can update their interests'),
    ('favorites','Anyone can insert favorites'),
    ('notifications','Users manage their own notifications'),
    ('notification_preferences','Users manage their notification preferences'),
    ('support_conversations','Users can update own support conversations'),
    ('support_conversations','Users can create own support conversations'),
    ('support_conversations','Users can view own support conversations')
  )
),
anon_privacy_writes AS (
  SELECT c.relname AS item
  FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='public' AND (
    (c.relname IN ('favorites','user_interests') AND (
      has_table_privilege('anon',c.oid,'INSERT') OR has_table_privilege('anon',c.oid,'UPDATE') OR has_table_privilege('anon',c.oid,'DELETE')
    )) OR
    (c.relname='analytics_events' AND (
      has_table_privilege('anon',c.oid,'SELECT') OR has_table_privilege('anon',c.oid,'UPDATE') OR has_table_privilege('anon',c.oid,'DELETE')
    )) OR
    (c.relname='search_history' AND has_table_privilege('anon',c.oid,'DELETE'))
  )
),
maintenance_privileges AS (
  SELECT c.relname AS item
  FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='public' AND c.relkind IN ('r','p')
    AND (SELECT bool_or(has_table_privilege(r.role_name,c.oid,privilege_name))
         FROM (VALUES ('anon'),('authenticated')) r(role_name)
         CROSS JOIN (VALUES ('TRUNCATE'),('REFERENCES'),('TRIGGER'),('MAINTAIN')) p(privilege_name))
),
admin_tables_readable AS (
  SELECT c.relname AS item
  FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='public' AND c.relname IN ('notification_templates','notification_logs')
    AND (has_table_privilege('anon',c.oid,'SELECT') OR has_table_privilege('authenticated',c.oid,'SELECT'))
),
authenticated_analytics_writes AS (
  SELECT c.relname AS item
  FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='public' AND c.relname='analytics_events'
    AND (has_table_privilege('authenticated',c.oid,'UPDATE') OR has_table_privilege('authenticated',c.oid,'DELETE'))
)
SELECT jsonb_build_object(
  'missing_columns',coalesce((SELECT jsonb_agg(item) FROM missing_columns),'[]'::jsonb),
  'missing_policies',coalesce((SELECT jsonb_agg(item) FROM missing_policies),'[]'::jsonb),
  'missing_functions',coalesce((SELECT jsonb_agg(item) FROM missing_functions),'[]'::jsonb),
  'missing_roles',coalesce((SELECT jsonb_agg(item) FROM missing_roles),'[]'::jsonb),
  'missing_rls',coalesce((SELECT jsonb_agg(item) FROM missing_rls),'[]'::jsonb),
  'legacy_policies',coalesce((SELECT jsonb_agg(item) FROM legacy_policies),'[]'::jsonb),
  'anon_privacy_writes',coalesce((SELECT jsonb_agg(item) FROM anon_privacy_writes),'[]'::jsonb),
  'maintenance_privileges',coalesce((SELECT jsonb_agg(item) FROM maintenance_privileges),'[]'::jsonb),
  'admin_tables_readable',coalesce((SELECT jsonb_agg(item) FROM admin_tables_readable),'[]'::jsonb),
  'authenticated_analytics_writes',coalesce((SELECT jsonb_agg(item) FROM authenticated_analytics_writes),'[]'::jsonb),
  'support_replies_table_present',to_regclass('public.support_conversation_replies') IS NOT NULL
)::text;
`;
  const validation = runPg("psql", [localUrl, "-X", "-v", "ON_ERROR_STOP=1", "-At", "-c", validationSql]).trim();
  const result = JSON.parse(validation);
  report.validation = result;
  const failureKeys = [
    "missing_columns","missing_policies","missing_functions","missing_roles","missing_rls",
    "legacy_policies","anon_privacy_writes","maintenance_privileges","admin_tables_readable",
    "authenticated_analytics_writes"
  ];
  const failures = failureKeys.filter(key => (result[key] ?? []).length > 0);
  if (!result.support_replies_table_present) failures.push("support_replies_table_present");
  if (failures.length) throw new Error("PostgreSQL replay completed but schema/security assertions failed: " + failures.join(", "));
  report.status = "replay_and_schema_contracts_passed";
  report.migrationCountApplied = versions.length;
  report.localSchemaOnlyReplay = true;
}

try {
  await main();
} catch (error) {
  report.status = report.baselineLoaded ? "replay_failed" : "baseline_or_dump_failed";
  report.failureSummary = String(error?.message ?? error).replace(/postgres(?:ql)?:\/\/[^\s]+/gi, "[connection withheld]").slice(0, 5000);
  process.exitCode = 1;
} finally {
  await saveReport();
  console.log(JSON.stringify(report, null, 2));
}
