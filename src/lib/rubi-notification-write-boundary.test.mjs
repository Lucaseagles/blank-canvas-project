import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("notification rows are server-created; consumers can only read and mark their own unread rows as read", () => {
  const migration = read("../../supabase/migrations/20261229220000_harden_notification_write_boundary.sql");
  const api = read("./engagement.functions.ts");
  const retention = read("../../supabase/migrations/20260826232630_install_retention_engine.sql");
  const contentWorker = read("../../supabase/migrations/20261124120000_sprint306_harden_content_notification_queue_temp_table.sql");
  const priceTrigger = read("../../supabase/migrations/20260821021122_b5ad9610-92da-4cb1-bb6d-29b8f83fe4d5.sql");

  // Both names exist in the historical migration chain; both broad policies must be removed.
  assert.match(migration, /DROP POLICY IF EXISTS "Users can manage their own notifications"/);
  assert.match(migration, /DROP POLICY IF EXISTS "Users manage their own notifications"/);
  assert.equal((migration.match(/DROP POLICY IF EXISTS .*notifications/g) || []).length, 2);
  assert.match(migration, /REVOKE ALL ON TABLE public\.notifications FROM PUBLIC, anon, authenticated/);
  assert.match(migration, /GRANT SELECT, UPDATE \(read\) ON TABLE public\.notifications TO authenticated/);
  assert.match(migration, /FOR SELECT[\s\S]*?USING \(auth\.uid\(\) = user_id\)/);
  assert.match(migration, /FOR UPDATE[\s\S]*?USING \(auth\.uid\(\) = user_id AND read = false\)[\s\S]*?WITH CHECK \(auth\.uid\(\) = user_id AND read = true\)/);
  assert.doesNotMatch(migration, /GRANT (?:INSERT|DELETE) ON TABLE public\.notifications/);
  assert.doesNotMatch(migration, /GRANT UPDATE ON TABLE public\.notifications/);

  assert.ok(migration.includes("REVOKE ALL ON TABLE public.notification_preferences FROM PUBLIC, anon, authenticated"));
  assert.ok(migration.includes("GRANT INSERT (user_id, push_enabled, retention_enabled, frequency_cap_days, updated_at)"));
  assert.ok(migration.includes("GRANT UPDATE (user_id, push_enabled, retention_enabled, frequency_cap_days, updated_at)"));
  // The explicit-choice timestamp is server-owned; never grant browser column writes.
  assert.doesNotMatch(migration, /GRANT (?:INSERT|UPDATE) \([^)]*retention_choice_at/);
  assert.ok(migration.includes('CREATE POLICY "Users read own notification preferences"'));
  assert.ok(migration.includes('CREATE POLICY "Users create own notification preferences"'));
  assert.ok(migration.includes('CREATE POLICY "Users update own notification preferences"'));
  assert.doesNotMatch(migration, /GRANT .*last_retention_sent_at/);

  const markRead = api.slice(api.indexOf("export const markNotificationRead"), api.indexOf("export const getPriceAlerts"));
  const markAllRead = api.slice(api.indexOf("export const markAllNotificationsRead"), api.indexOf("export const getPersonalHistoryEvents"));
  assert.match(markRead, /\.update\(\{ read: true \}\)[\s\S]*?\.eq\("user_id", userId\)/);
  assert.match(markAllRead, /\.update\(\{ read: true \}\)[\s\S]*?\.eq\("user_id", userId\)[\s\S]*?\.eq\("read", false\)/);

  assert.match(retention, /SECURITY DEFINER[\s\S]*?INSERT INTO public\.notifications/);
  assert.match(contentWorker, /SECURITY DEFINER[\s\S]*?INSERT INTO public\.notifications/);
  assert.match(priceTrigger, /INSERT INTO public\.notifications/);
  assert.match(priceTrigger, /LANGUAGE plpgsql SECURITY DEFINER/);
  assert.doesNotMatch(api, /\.from\("notifications"\)\.insert/);
  assert.doesNotMatch(api, /\.from\("notifications"\)\.delete/);
});
