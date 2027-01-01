import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const api = readFileSync("src/lib/admin-support.functions.ts", "utf8");

const migration = readFileSync(
  "supabase/migrations/20270101010000_copy3_p09_human_reply_refreshes_conversation_activity.sql",
  "utf8",
);

test("P09 human reply refreshes the canonical conversation activity timestamp", () => {
  const replyInsert = migration.indexOf("INSERT INTO public.support_conversation_replies");
  const activityUpdate = migration.indexOf("UPDATE public.support_conversations");
  const notificationInsert = migration.indexOf("INSERT INTO public.notifications");
  const auditInsert = migration.indexOf("INSERT INTO public.admin_audit_log");

  assert.ok(replyInsert >= 0, "human reply must remain append-only");
  assert.ok(activityUpdate > replyInsert, "conversation activity must update after the reply is inserted");
  assert.ok(notificationInsert > activityUpdate, "notification remains in the same transaction after activity refresh");
  assert.ok(auditInsert > notificationInsert, "audit remains in the same transaction");
  assert.match(migration, /SET updated_at = now\(\)\s+WHERE id = p_conversation_id/);
  assert.match(api, /from\("support_conversations"\)[\s\S]*?order\("updated_at", \{ ascending: false \}\)/);
  assert.match(migration, /FOR UPDATE/);
  assert.match(migration, /Only open support conversations accept replies/);
  assert.match(migration, /p_actor AND r\.role IN \('owner', 'support_admin'\)/);
  assert.match(migration, /REVOKE ALL ON FUNCTION public\.rubi_create_support_conversation_reply/);
  assert.match(migration, /GRANT EXECUTE ON FUNCTION public\.rubi_create_support_conversation_reply\(uuid, text, uuid\)\s+TO service_role/);
});
