import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("P07 data surface map names the user-linked schema candidates and their safety boundaries", () => {
  const types = read("../integrations/supabase/types.ts");
  const map = read("../../docs/privacy/copy-3-p07-user-linked-data-surface-map.md");
  for (const table of [
    "ab_assignments", "admin_audit_log", "analytics_events", "browsing_history", "commercial_profiles",
    "content_affinity_log", "favorites", "hidden_from_recently_viewed", "notification_logs", "notification_preferences",
    "notifications", "point_transactions", "popup_events", "price_alerts", "profiles", "push_subscriptions",
    "recently_shown", "rubi_primary_master", "scheduled_posts", "search_history", "strategy_orchestrations",
    "support_chat_log", "support_conversations", "user_badges", "user_interests", "user_missions", "user_points",
    "user_preferences", "user_rewards", "user_roles", "user_segments", "video_watch_progress", "whatsapp_messages",
    "hidden_from_recently_viewed", "search_history", "user_interests", "content_affinity_log",
    "analytics_events", "popup_events", "ab_assignments", "notifications",
    "notification_preferences", "notification_logs", "push_subscriptions", "price_alerts",
    "point_transactions", "user_points", "user_badges", "user_missions", "user_rewards",
    "referrals", "referral_events", "user_segments", "video_watch_progress",
    "support_conversations", "support_conversation_replies", "support_chat_log", "whatsapp_messages", "user_roles", "admin_audit_log",
  ]) {
    assert.match(types, new RegExp("^      " + table + ": \\{", "m"), "generated schema missing " + table);
    assert.ok(map.includes("`" + table + "`"), "P07 map missing " + table);
  }
  assert.match(map, /Never include raw `auth` or `p256dh`/);
  assert.match(map, /never accept a target `user_id` from the browser/);
  assert.match(map, /not a substitute for the missing rights journeys/);
  assert.match(map, /No migration, production write, data deletion or account mutation was performed/);
  assert.match(map, /Auth foreign-key deletion graph/);
  assert.match(map, /commercial_profiles/);
  assert.match(map, /rubi_primary_master\.user_id` \(RESTRICT\)/);
  assert.match(map, /hub_partner_commission_payouts/);
  assert.match(map, /rubi_creator_team_members/);
  assert.match(map, /No deletion was attempted/);
  assert.match(map, /34 public relations had at least one of those identity columns/);
  assert.match(map, /storage\.buckets\.owner_id/);
  assert.match(map, /rubi-creative-license-evidence/);
  assert.match(map, /not a full call-graph or retention\/legal inventory/);
  assert.match(map, /support_conversation_replies/);
  assert.match(map, /retention_choice_at/);
  assert.match(map, /ON DELETE CASCADE/);
  assert.match(map, /type support_reply/);
  assert.match(map, /not proof that the connected production project has received the migrations/);
  assert.match(map, /Existing privacy-rights objects in production/);
  assert.match(map, /No public table for privacy requests, consent records, data exports, deletion requests or erasure jobs/);
  assert.match(map, /rubi_delete_banner_audited/);


});
