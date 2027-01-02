import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const workflow = readFileSync(new URL("../../.github/workflows/rubi-production-schema-audit.yml", import.meta.url), "utf8");

test("Copy 03/09 production snapshot declares expected migrations and respects read-only history access", () => {
  const migrationBlock=workflow.match(/const requiredCopy3MigrationVersions=\\[([\\s\\S]*?)\\];/)?.[1]??"";
  const migrationVersions=[...migrationBlock.matchAll(/"(\\d{14})"/g)].map(match=>match[1]);
  assert.equal(new Set(migrationVersions).size,migrationVersions.length,"Copy3 migration versions must be unique");
  assert.deepEqual(migrationVersions,[...migrationVersions].sort(),"Copy3 migration versions must be dependency-ordered");
  assert.ok(workflow.includes("has_table_privilege(current_user,c.oid,'SELECT')"));
  assert.ok(workflow.includes("n.nspname='supabase_migrations' and c.relname='schema_migrations'"));
  assert.ok(workflow.includes("migration_history_readable"));
  assert.ok(workflow.includes("has_schema_privilege(current_user,'supabase_migrations','USAGE')"));
  assert.ok(workflow.includes("migration_history_schema_usage"));
  assert.ok(workflow.includes("if [[ \"$history_readable\" == \"true\" ]]"));
  assert.ok(workflow.includes("has_schema_privilege(current_user,'supabase_migrations','USAGE')"));
  assert.ok(workflow.includes("recordedMigrationVersions=new Set(historicalRows.map(row=>row.version))"));
  assert.ok(workflow.includes('if [[ "$history_readable" == "true" ]]'));
  assert.ok(workflow.includes("supabase_migrations.schema_migrations"));
  assert.ok(workflow.includes("missingCopy3MigrationVersions"));
  assert.ok(workflow.includes("migrationHistoryReadable"));
  assert.ok(workflow.includes("?requiredCopy3MigrationVersions.filter"));
  assert.ok(workflow.includes("not_readable_by_readonly_audit_role"));
  assert.ok(workflow.includes("expected_copy3_migrations_not_recorded"));
  assert.ok(workflow.includes("rubi-production-history-statements.tsv"));
  assert.ok(workflow.includes("buildMigrationInventory"));
  assert.ok(workflow.includes("exact_content_match_under_different_version"));
  assert.ok(workflow.includes("not_exactly_recorded_requires_catalog_equivalence"));
  assert.ok(workflow.includes("rawProductionMigrationSqlUploaded:false"));
  assert.ok(workflow.includes("rubi-migration-content-reconciliation.json"));
  for (const version of ["20261126011000","20261229220000","20261229230000","20261231190000","20261231200000","20261231210000","20261231230000","20261231233000","20261231235000","20270101010000","20270101020000","20270101030000"]) {
    assert.ok(workflow.includes(`"${version}"`), `missing Copy 3 migration version: ${version}`);
  }
});

test("Copy 03/09 production snapshot checks the real P07-P09 schema prerequisites", () => {
  for (const table of ["profiles","user_roles","admin_audit_log","analytics_events","favorites","user_interests","search_history","user_preferences","browsing_history","hidden_from_recently_viewed","notifications","notification_preferences","notification_logs","notification_templates","push_subscriptions","support_conversations","support_faq","campaigns","campaign_channels","campaign_products","products","automation_rules","rubi_primary_master"]) {
    assert.ok(workflow.includes(`"${table}"`), `missing Copy 3 base dependency: ${table}`);
  }
  for (const signature of ["has_role(uuid,app_role)","log_automation_activity(uuid,jsonb,text,text)","rubi_mutate_legacy_campaign_audited(text,uuid,jsonb,text[],uuid[],uuid,uuid)","run_retention_engine(integer)"]) {
    assert.ok(workflow.includes(`"${signature}"`), `missing Copy 3 base function: ${signature}`);
  }
  for (const table of ["support_conversation_replies"]) {
    assert.ok(workflow.includes(`"${table}"`), `missing Copy 3 table prerequisite: ${table}`);
  }
  for (const column of [
    "notification_preferences.retention_choice_at",
    "support_conversations.assigned_to",
    "support_conversations.resolved_at",
    "support_conversations.resolved_by",
    "support_conversations.resolution_reason",
    "campaigns.approval_status",
    "campaigns.approved_at",
    "campaigns.approved_by",
  ]) assert.ok(workflow.includes(`"${column}"`), `missing Copy 3 column prerequisite: ${column}`);
  for (const fn of [
    "rubi_get_aggregated_social_proof_counts",
    "rubi_get_consumer_signal_aggregates",
    "rubi_process_due_campaigns",
    "rubi_create_support_conversation_reply",
    "rubi_assign_support_conversation",
    "rubi_resolve_support_conversation",
    "get_notification_intelligence",
  ]) assert.ok(workflow.includes(`"${fn}"`), `missing Copy 3 function prerequisite: ${fn}`);
  for (const signature of [
    "rubi_get_aggregated_social_proof_counts(uuid,timestamp with time zone)",
    "rubi_get_consumer_signal_aggregates(uuid)",
    "rubi_process_due_campaigns(timestamp with time zone)",
    "rubi_create_support_conversation_reply(uuid,text,uuid)",
    "rubi_assign_support_conversation(uuid,uuid,uuid)",
    "rubi_resolve_support_conversation(uuid,text,uuid)",
    "get_notification_intelligence(uuid)",
    "admin_list_users(integer,integer,text,boolean)",
    "admin_set_profile_banned(uuid,boolean,text,uuid)",
  ]) assert.ok(workflow.includes(`"${signature}"`), `missing exact Copy 3 function signature: ${signature}`);
  assert.ok(workflow.includes('"20261229123000"'), "missing browser maintenance privilege hardening migration");
  for (const version of ["20261126020000","20261127235900","20261226120000","20261226123000","20261229123000","20261229140000","20261229140100","20261229170000"]) {
    assert.ok(workflow.includes(`"${version}"`), `missing admin role migration version: ${version}`);
  }
  assert.ok(workflow.includes('"rubi_manage_admin_profile(uuid,uuid,app_role,boolean)"'));
  for (const role of ["commercial_admin","support_admin"]) {
    assert.ok(workflow.includes(`"${role}"`), `missing dedicated admin role check: ${role}`);
  }
});

test("Copy 03/09 audit checks RLS policies and removes legacy broad consumer policies", () => {
  for (const name of [
    "Users can view their own events",
    "Users can delete own search history",
    "Authenticated users read own notifications",
    "Authenticated users mark own unread notifications as read",
    "Owners can manage notification templates",
    "Owners can view notification logs",
    "Users read own notification preferences",
    "Users create own notification preferences",
    "Users update own notification preferences",
    "Consumers read own support conversations",
    "Consumers create own open support conversations",
    "Consumers update own open support conversations",
  ]) assert.ok(workflow.includes(`"${name}"`), `missing least-privilege policy: ${name}`);
  for (const name of [
    "Anyone can insert user_interests",
    "Anyone can update their interests",
    "Anyone can insert favorites",
    "Users manage their own notifications",
    "Users manage their notification preferences",
    "Users can update own support conversations",
    "Users can create own support conversations",
    "Users can view own support conversations",
  ]) assert.ok(workflow.includes(`"${name}"`), `missing legacy-policy detection: ${name}`);
  assert.ok(workflow.includes("legacyPoliciesStillPresent"));
  assert.ok(workflow.includes("missingCopy3Rls"));
});

test("Copy 03/09 audit verifies authenticated table and column grants without modifying production", () => {
  assert.ok(workflow.includes("'authenticated_table_privileges'"));
  assert.ok(workflow.includes("'authenticated_column_privileges'"));
  assert.ok(workflow.includes("anonPrivacyTableWrites"));
  assert.ok(workflow.includes("authenticatedP07PrivilegeViolations"));
  for (const table of ["analytics_events","favorites","user_interests","search_history"]) {
    assert.ok(workflow.includes(`"${table}"`), `missing P07 privacy table audit: ${table}`);
  }
  assert.ok(workflow.includes("'anon_table_privileges'"));
  assert.ok(workflow.includes("'public_maintenance_privileges'"));
  assert.ok(workflow.includes("has_table_privilege(r.role_name,c.oid,'TRUNCATE')"));
  assert.ok(workflow.includes("has_table_privilege(r.role_name,c.oid,'REFERENCES')"));
  assert.ok(workflow.includes("has_table_privilege(r.role_name,c.oid,'TRIGGER')"));
  assert.ok(workflow.includes("has_table_privilege(r.role_name,c.oid,'MAINTAIN')"));
  assert.ok(workflow.includes("broadPublicMaintenancePrivileges"));
  assert.ok(workflow.includes("clientReadableAdminTables"));
  assert.ok(workflow.includes("clientReadableAdminNotificationTables"));
  assert.ok(workflow.includes("broadAuthenticatedTableWrites"));
  assert.ok(workflow.includes("disallowedAuthenticatedColumnWrites"));
  assert.ok(workflow.includes("productionWritePerformed:false"));
  assert.ok(workflow.includes("blocked_by_copy3_production_prerequisites"));
  assert.ok(workflow.includes("missingCopy3BaseTables.length"));
  assert.ok(workflow.includes("missingCopy3BaseFunctionSignatures.length"));
  assert.ok(workflow.includes("migration_history_schema_usage_missing"));
  assert.ok(workflow.includes("This audit is read-only and does not apply migrations"));
});
