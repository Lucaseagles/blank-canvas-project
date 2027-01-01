import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("P09 human replies use a separate append-only record instead of mutating consumer/AI JSONB", () => {
  const sql = read("../../supabase/migrations/20261231190000_copy3_p09_append_only_support_replies.sql");
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.support_conversation_replies/);
  assert.match(sql, /REVOKE ALL PRIVILEGES ON TABLE public\.support_conversations FROM PUBLIC, anon, authenticated/);
  assert.match(sql, /GRANT SELECT \(id, user_id, messages, resolved, whatsapp_handoff, created_at, updated_at\)[\s\S]*TO authenticated/);
  assert.match(sql, /GRANT INSERT \(user_id, messages, whatsapp_handoff\)[\s\S]*TO authenticated/);
  assert.match(sql, /GRANT UPDATE \(messages, whatsapp_handoff\)[\s\S]*TO authenticated/);
  assert.doesNotMatch(sql, /GRANT UPDATE ON TABLE public\.support_conversations TO authenticated/);
  assert.match(sql, /assigned_to uuid REFERENCES auth\.users\(id\) ON DELETE SET NULL/);
  assert.match(sql, /resolved_by uuid REFERENCES auth\.users\(id\) ON DELETE SET NULL/);
  assert.match(sql, /conversation_id uuid NOT NULL REFERENCES public\.support_conversations\(id\) ON DELETE CASCADE/);
  assert.match(sql, /author_user_id uuid REFERENCES auth\.users\(id\) ON DELETE SET NULL/);
  assert.match(sql, /body text NOT NULL CHECK \(char_length\(btrim\(body\)\) BETWEEN 1 AND 5000\)/);
  assert.match(sql, /ENABLE ROW LEVEL SECURITY/);
  assert.match(sql, /Consumers read human replies in their own conversations/);
  assert.match(sql, /c\.user_id = auth\.uid\(\)/);
  assert.match(sql, /REVOKE ALL ON TABLE public\.support_conversation_replies FROM PUBLIC, anon, authenticated/);
  assert.match(sql, /GRANT SELECT ON TABLE public\.support_conversation_replies TO authenticated/);
  assert.doesNotMatch(sql, /GRANT (INSERT|UPDATE|DELETE).*support_conversation_replies TO authenticated/i);
  assert.match(sql, /FOR UPDATE/);
  assert.match(sql, /Only open support conversations accept replies/);
  assert.match(sql, /RUBI_SUPPORT_HUMAN_REPLY_CREATED/);
  assert.match(sql, /INSERT INTO public\.notifications \(user_id, type, title, body, product_id\)/);
  assert.match(sql, /'support_reply'/);
  assert.match(sql, /'A equipe RUBI respondeu'/);
  assert.match(sql, /Abra o atendimento para continuar/);
  assert.match(sql, /v_user_id/);
  assert.doesNotMatch(sql, /INSERT INTO public\.notifications[\s\S]{0,500}v_body/);

  assert.match(sql, /body_length/);
  assert.doesNotMatch(sql, /jsonb_build_object\([^\n]*body['"]/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.rubi_create_support_conversation_reply\(uuid, text, uuid\)\s+TO service_role/);
});

test("P09 administrative reply functions use the support guard and derive author from authenticated server context", () => {
  const api = read("./admin-support.functions.ts");
  const listStart = api.indexOf("export const listAdminSupportHumanReplies");
  const sendStart = api.indexOf("export const createAdminSupportHumanReply");
  assert.ok(listStart >= 0 && sendStart > listStart);
  const listBlock = api.slice(listStart, sendStart);
  const sendBlock = api.slice(sendStart);
  assert.match(listBlock, /\.middleware\(\[requireSupportRole\]\)/);
  assert.match(listBlock, /\.eq\("conversation_id", data\.conversationId\)/);
  assert.match(listBlock, /\.limit\(200\)/);
  assert.match(sendBlock, /\.middleware\(\[requireSupportRole\]\)/);
  assert.match(api, /body: z\.string\(\)\.trim\(\)\.min\(1\)\.max\(5000\)/);
  assert.match(sendBlock, /p_actor: context\.userId/);
  assert.match(sendBlock, /rubi_create_support_conversation_reply/);
});

test("P09 consumer bubble reads only RLS-visible replies and labels human authors separately from AI", () => {
  const bubble = read("../components/support/SupportFloatingBubble.tsx");
  assert.match(bubble, /from\("support_conversation_replies"\)/);
  assert.match(bubble, /select\("id,conversation_id,body,created_at"\)/);
  assert.match(bubble, /select\("id,created_at,resolved,messages"\)/);
  assert.match(bubble, /\.limit\(10\)/);
  assert.match(bubble, /\.in\("conversation_id", conversationIds\)/);
  assert.match(bubble, /window\.addEventListener\("rubi:open-support", openSupport\)/);
  assert.match(bubble, /sessionStorage\.getItem\(pendingOpenKey\)/);
  assert.match(bubble, /sessionStorage\.removeItem\(pendingOpenKey\)/);

  const alerts = read("../routes/alerts.tsx");
  assert.match(alerts, /notif\.type === "support_reply"/);
  assert.match(alerts, /Abrir atendimento/);
  assert.match(alerts, /Headset/);
  assert.match(alerts, /notif\.type === 'support_reply' \? <Headset size=\{20\}/);
  const adminSupport = read("./admin-support.functions.ts");
  const pushHelper = read("./push.server.ts");
  assert.match(adminSupport, /sendPushNotification\(\{ endpoint: subscription\.endpoint, p256dh, auth \}/);
  assert.match(adminSupport, /preferences\?\.push_enabled !== false/);
  assert.match(adminSupport, /\.from\("push_subscriptions"\)[\s\S]*?\.eq\("user_id", recipientId\)/);
  assert.match(adminSupport, /type: "support_reply_push"/);
  assert.match(adminSupport, /status: "sent"/);
  assert.match(adminSupport, /status: "failed"/);
  assert.match(adminSupport, /body: "Há uma nova resposta na sua solicitação de suporte\."/);
  assert.match(adminSupport, /provider_status/);
  const serviceWorker = read("../../public/sw.js");
  assert.match(serviceWorker, /new URL\(event\.notification\.data\?\.url/);
  assert.match(serviceWorker, /clientUrl\.pathname === urlToOpen\.pathname/);
  assert.match(serviceWorker, /openWindow\(urlToOpen\.href\)/);
  assert.match(serviceWorker, /requestedUrl\.origin === scopeUrl\.origin/);


  assert.match(adminSupport, /Support reply push dispatch could not complete/);
  assert.match(adminSupport, /Push subscription is missing encryption keys and was removed/);
  const replyRpcIndex = adminSupport.indexOf('rpc("rubi_create_support_conversation_reply"');
  const pushIndex = adminSupport.indexOf("sendPushNotification({ endpoint: subscription.endpoint");
  assert.ok(replyRpcIndex >= 0 && pushIndex > replyRpcIndex, "push must run only after the in-app reply RPC commits");

  assert.doesNotMatch(adminSupport, /payload:\s*\{[^}]*p256dh/);
  assert.doesNotMatch(adminSupport, /payload:\s*\{[^}]*auth:/);
  assert.doesNotMatch(adminSupport, /error_message:[^\n]*(?:p256dh|auth:)/);
  assert.doesNotMatch(adminSupport, /pushDispatchError\.message/);

  assert.doesNotMatch(pushHelper, /admin@example\.com/);
  assert.match(pushHelper, /email\.endsWith\('\@example\.com'\)/);


  assert.match(alerts, /window\.dispatchEvent\(new Event\("rubi:open-support"\)\)/);
  assert.match(alerts, /sessionStorage\.setItem\("rubi_open_support_after_hydration", "1"\)/);


  const historyQuery = bubble.slice(bubble.indexOf('select("id,created_at,resolved,messages")'), bubble.indexOf('from("support_conversation_replies")'));
  assert.ok(!historyQuery.includes('.eq("resolved", false)'));
  assert.match(bubble, /conversationCreatedAt/);
  assert.match(bubble, /Solicitações anteriores/);
  assert.match(bubble, /normalizeSupportHistoryMessages/);
  assert.match(bubble, /setSupportHistory\(\[\]\)/);
  assert.match(bubble, /if \(isOpen && authUserId\) void loadHumanReplies\(\)/);
  assert.match(bubble, /setAuthUserId\(nextUserId\)/);
  assert.doesNotMatch(bubble, /await loadHumanReplies\(\)/);
  assert.match(bubble, /Equipe RUBI · Atendimento humano/);
  assert.match(bubble, /humanReplies\.map/);
  assert.match(bubble, /Atualizar respostas da equipe/);
  assert.match(bubble, /setHumanReplies\(\[\]\)/);
});

test("P09 admin inbox exposes audited reply, assignment, transfer and resolution controls", () => {
  const admin = read("../support/SupportAnalytics.tsx");
  const composer = read("../support/SupportHumanReplies.tsx");
  const types = read("../integrations/supabase/types.ts");
  const actions = read("../support/SupportConversationActions.tsx");
  const migration = read("../../supabase/migrations/20261231190000_copy3_p09_append_only_support_replies.sql");
  const api = read("./admin-support.functions.ts");
  assert.match(admin, /SupportHumanReplies conversationId=\{conversation\.id\}/);
  assert.match(admin, /Atendimento humano com autoria, atribuição, transferência e encerramento auditados/);
  assert.match(admin, /<SupportConversationActions/);
  assert.match(composer, /createAdminSupportHumanReply/);
  assert.match(composer, /Resposta registrada com autoria e trilha de auditoria/);
  assert.match(types, /support_conversation_replies: \{/);
  assert.match(types, /rubi_create_support_conversation_reply: \{/);
  assert.match(actions, /assignAdminSupportConversation/);
  assert.match(actions, /resolveAdminSupportConversation/);
  assert.ok(api.includes("reason: z.string().trim().min(1).max(1000)"));
  assert.match(actions, /Responsável atual/);
  assert.match(migration, /rubi_assign_support_conversation/);
  assert.match(migration, /rubi_resolve_support_conversation/);
  assert.match(migration, /RUBI_SUPPORT_CONVERSATION_ASSIGNED/);
  assert.match(migration, /RUBI_SUPPORT_CONVERSATION_RESOLVED/);
  assert.match(migration, /resolution_reason/);
  assert.match(types, /rubi_assign_support_conversation: \{/);
  assert.match(types, /rubi_resolve_support_conversation: \{/);
});
