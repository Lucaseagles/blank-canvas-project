import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupportRole } from "@/lib/auth-guards.server";
import { sanitizeSupportMessages } from "@/lib/rubi-support-message-sanitizer";

const LimitSchema = z.object({ limit: z.number().int().min(1).max(500).default(500) });
const SupportConversationIdSchema = z.object({ conversationId: z.string().uuid() });
const SupportReplySchema = z.object({
  conversationId: z.string().uuid(),
  body: z.string().trim().min(1).max(5000),
});
const SupportAssignmentSchema = z.object({ conversationId: z.string().uuid(), assignedTo: z.string().uuid().nullable() });
const SupportResolutionSchema = z.object({ conversationId: z.string().uuid(), reason: z.string().trim().min(1).max(1000) });

const FALLBACK_UNANSWERED_MESSAGE = "Ainda não encontrei uma resposta confiável para essa dúvida na nossa base.";
function normalizeSupportQuestion(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
function parseSupportMessages(value: unknown): { type?: string; text?: string }[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((message): { type?: string; text?: string }[] => {
    if (typeof message !== "object" || message === null || Array.isArray(message)) return [];
    const candidate = message as Record<string, unknown>;
    const type = candidate["type"];
    const text = candidate["text"];
    return [{
      ...(typeof type === "string" ? { type } : {}),
      ...(typeof text === "string" ? { text } : {}),
    }];
  });
}
function extractUnansweredSupportQuestions(conversations: unknown[]) {
  const fallback = normalizeSupportQuestion(FALLBACK_UNANSWERED_MESSAGE);
  const unansweredQuestions: { question: string; asked_at: string }[] = [];
  for (const value of conversations) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) continue;
    const conversation = value as Record<string, unknown>;
    const messages = parseSupportMessages(conversation["messages"]);
    const askedAt = typeof conversation["updated_at"] === "string"
      ? conversation["updated_at"]
      : typeof conversation["created_at"] === "string" ? conversation["created_at"] : "";
    if (!askedAt) continue;
    messages.forEach((message, index) => {
      const immediateReply = messages[index + 1];
      if (message.type !== "user" || !message.text?.trim() || immediateReply?.type !== "bot" || !immediateReply.text) return;
      if (!normalizeSupportQuestion(immediateReply.text).includes(fallback)) return;
      unansweredQuestions.push({ question: message.text.trim(), asked_at: askedAt });
    });
  }
  return unansweredQuestions;
}

export const getAdminSupportAnalytics = createServerFn({ method: "POST" })
  .middleware([requireSupportRole])
  .inputValidator((data: unknown) => LimitSchema.parse(data ?? {}))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: conversations, error: conversationsError }, { count: faqCount, error: faqError }, { data: roleRows, error: roleError }] = await Promise.all([
      supabaseAdmin.from("support_conversations").select("id,user_id,assigned_to,messages,resolved,whatsapp_handoff,created_at,updated_at,resolved_at,resolved_by,resolution_reason").order("created_at", { ascending: false }).limit(data.limit),
      supabaseAdmin.from("support_faq").select("id", { count: "exact", head: true }).eq("is_active", true),
      supabaseAdmin.from("user_roles").select("user_id,role").in("role", ["owner", "support_admin"]).limit(200),
    ]);
    if (conversationsError) throw new Error(conversationsError.message);
    if (faqError) throw new Error(faqError.message);
    if (roleError) throw new Error(roleError.message);
    const consumerIds = [...new Set((conversations ?? []).map((row) => row.user_id).filter(Boolean))];
    const assigneeIds = [...new Set([...(roleRows ?? []).map((row) => row.user_id), ...(conversations ?? []).map((row) => row.assigned_to).filter(Boolean), ...(conversations ?? []).map((row) => row.resolved_by).filter(Boolean)])];
    const profileIds = [...new Set([...consumerIds, ...assigneeIds])];
    const { data: profiles, error: profilesError } = profileIds.length
      ? await supabaseAdmin.from("profiles").select("user_id,display_name").in("user_id", profileIds)
      : { data: [], error: null };
    if (profilesError) throw new Error(profilesError.message);
    const displayNames = new Map((profiles ?? []).flatMap((profile) =>
      typeof profile.display_name === "string" && profile.display_name.trim()
        ? [[profile.user_id, profile.display_name.trim().slice(0, 120)] as const]
        : []
    ));
    const sanitizedConversations = (conversations ?? []).map(({ user_id, assigned_to, resolved_by, ...conversation }) => ({
      ...conversation,
      assignedTo: assigned_to,
      resolvedBy: resolved_by,
      resolvedByLabel: resolved_by ? displayNames.get(resolved_by) ?? "Administrador sem nome" : null,
      assignedLabel: assigned_to ? displayNames.get(assigned_to) ?? "Administrador sem nome" : null,
      consumerLabel: displayNames.get(user_id) ?? "Consumidor sem nome",
      messages: sanitizeSupportMessages(conversation.messages),
    }));
    const roleByUser = new Map<string, string>();
    for (const row of roleRows ?? []) {
      if (row.role === "owner" || !roleByUser.has(row.user_id)) roleByUser.set(row.user_id, row.role);
    }
    const availableAssignees = [...roleByUser.entries()].map(([userId, role]) => ({
      userId,
      label: displayNames.get(userId) ?? (role === "owner" ? "Shadow Master" : "Administrador de Suporte"),
      role,
    }));
    const activeUserCount = consumerIds.length;
    return { conversations: sanitizedConversations, availableAssignees, activeUserCount, faqCount: Number(faqCount ?? 0) };
  });

export const getAdminSupportGaps = createServerFn({ method: "POST" })
  .middleware([requireSupportRole])
  .inputValidator((data: unknown) => LimitSchema.parse(data ?? {}))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: logs, error: logError }, { data: conversations, error: conversationError }] = await Promise.all([
      supabaseAdmin.from("support_chat_log").select("question,created_at,matched_article_id").is("matched_article_id", null).order("created_at", { ascending: false }).limit(data.limit),
      supabaseAdmin.from("support_conversations").select("messages,created_at,updated_at").order("updated_at", { ascending: false }).limit(data.limit),
    ]);
    if (logError) throw new Error(logError.message);
    if (conversationError) throw new Error(conversationError.message);
    return {
      logs: (logs ?? []).flatMap((row) => typeof row.question === "string" && typeof row.created_at === "string"
        ? [{ question: row.question, created_at: row.created_at }]
        : []),
      unansweredQuestions: extractUnansweredSupportQuestions(conversations ?? []),
    };
  });

export const listAdminSupportHumanReplies = createServerFn({ method: "GET" })
  .middleware([requireSupportRole])
  .inputValidator((data: unknown) => SupportConversationIdSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: replies, error } = await (supabaseAdmin as any)
      .from("support_conversation_replies")
      .select("id,body,created_at")
      .eq("conversation_id", data.conversationId)
      .order("created_at", { ascending: true })
      .limit(200);
    if (error) throw new Error(error.message);
    return (replies ?? []) as { id: string; body: string; created_at: string }[];
  });

export const createAdminSupportHumanReply = createServerFn({ method: "POST" })
  .middleware([requireSupportRole])
  .inputValidator((data: unknown) => SupportReplySchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: replyId, error } = await (supabaseAdmin as any).rpc("rubi_create_support_conversation_reply", {
      p_conversation_id: data.conversationId,
      p_body: data.body,
      p_actor: context.userId,
    });
    if (error) throw new Error(error.message);
    if (typeof replyId !== "string") throw new Error("A resposta não foi registrada.");

    // The in-app notification is committed by the RPC. Push is a best-effort
    // delivery attempt and must never roll back or hide the human support reply.
    try {
      const { data: conversation, error: conversationError } = await supabaseAdmin
        .from("support_conversations")
        .select("user_id")
        .eq("id", data.conversationId)
        .maybeSingle();
      if (conversationError) throw conversationError;
      const recipientId = conversation?.user_id;
      if (recipientId) {
        const { data: preferences, error: preferencesError } = await supabaseAdmin
          .from("notification_preferences")
          .select("push_enabled")
          .eq("user_id", recipientId)
          .maybeSingle();
        if (preferencesError) throw preferencesError;
        if (preferences?.push_enabled !== false) {
          const { data: subscriptions, error: subscriptionsError } = await supabaseAdmin
            .from("push_subscriptions")
            .select("id,endpoint,p256dh,auth")
            .eq("user_id", recipientId);
          if (subscriptionsError) throw subscriptionsError;
          if (subscriptions?.length) {
            const vapidConfigured = Boolean(
              process.env["VAPID_PUBLIC_KEY"] &&
              process.env["VAPID_PRIVATE_KEY"] &&
              process.env["VAPID_EMAIL"]?.startsWith("mailto:") &&
              !process.env["VAPID_EMAIL"]?.endsWith("@example.com"),
            );
            if (!vapidConfigured) {
              await supabaseAdmin.from("notification_logs").insert({
                user_id: recipientId,
                type: "support_reply_push",
                status: "failed",
                error_message: "Push not attempted: VAPID credentials are not configured.",
                payload: { channel: "push", conversation_id: data.conversationId, reason: "vapid_not_configured" },
              });
            } else {
              const { sendPushNotification } = await import("@/lib/push.server");
              await Promise.all(subscriptions.map(async (subscription) => {
                const p256dh = subscription.p256dh;
                const auth = subscription.auth;
                if (!p256dh || !auth) {
                  await supabaseAdmin.from("push_subscriptions").delete().eq("id", subscription.id).eq("user_id", recipientId);
                  await supabaseAdmin.from("notification_logs").insert({
                    user_id: recipientId,
                    type: "support_reply_push",
                    status: "failed",
                    error_message: "Push subscription is missing encryption keys and was removed.",
                    payload: { channel: "push", conversation_id: data.conversationId, reason: "invalid_subscription" },
                  });
                  return;
                }
                try {
                  const result = await sendPushNotification({ endpoint: subscription.endpoint, p256dh, auth }, {
                    title: "A equipe RUBI respondeu",
                    body: "Há uma nova resposta na sua solicitação de suporte.",
                    data: { url: "/alerts" },
                  });
                  if ("expired" in result && result.expired === true) {
                    await supabaseAdmin.from("push_subscriptions").delete().eq("id", subscription.id).eq("user_id", recipientId);
                    await supabaseAdmin.from("notification_logs").insert({
                      user_id: recipientId,
                      type: "support_reply_push",
                      status: "failed",
                      error_message: "Push subscription expired and was removed.",
                      payload: { channel: "push", conversation_id: data.conversationId, provider_status: 410 },
                    });
                    return;
                  }
                  const providerStatus = (result as { statusCode?: unknown }).statusCode;
                  await supabaseAdmin.from("notification_logs").insert({
                    user_id: recipientId,
                    type: "support_reply_push",
                    status: "sent",
                    sent_at: new Date().toISOString(),
                    payload: {
                      channel: "push",
                      conversation_id: data.conversationId,
                      provider_status: typeof providerStatus === "number" ? providerStatus : null,
                    },
                  });
                } catch (pushError) {
                  const statusCode = pushError && typeof pushError === "object" && "statusCode" in pushError
                    ? Number((pushError as { statusCode?: unknown }).statusCode)
                    : null;
                  await supabaseAdmin.from("notification_logs").insert({
                    user_id: recipientId,
                    type: "support_reply_push",
                    status: "failed",
                    error_message: statusCode ? `Push provider request failed (HTTP ${statusCode}).` : "Push provider request failed.",
                    payload: { channel: "push", conversation_id: data.conversationId, provider_status: statusCode },
                  });
                }
              }));
            }
          }
        }
      }
    } catch (pushDispatchError) {
      // Keep the support reply successful even if preference lookup, subscription
      // lookup or log persistence fails. Do not log endpoints or subscription keys.
      console.error("Support reply push dispatch could not complete:", pushDispatchError instanceof Error ? pushDispatchError.message : "Unknown error");
    }
    return { id: replyId };
  });


export const assignAdminSupportConversation = createServerFn({ method: "POST" })
  .middleware([requireSupportRole])
  .inputValidator((data: unknown) => SupportAssignmentSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).rpc("rubi_assign_support_conversation", {
      p_conversation_id: data.conversationId,
      p_target: data.assignedTo,
      p_actor: context.userId,
    });
    if (error) throw new Error(error.message);
    return { success: true };
  });

export const resolveAdminSupportConversation = createServerFn({ method: "POST" })
  .middleware([requireSupportRole])
  .inputValidator((data: unknown) => SupportResolutionSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).rpc("rubi_resolve_support_conversation", {
      p_conversation_id: data.conversationId,
      p_reason: data.reason,
      p_actor: context.userId,
    });
    if (error) throw new Error(error.message);
    return { success: true };
  });


export const getSupportAuditHistory = createServerFn({ method: "GET" })
  .middleware([requireSupportRole])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("admin_audit_log")
      .select("id,actor_user_id,action_type,entity_type,entity_id,previous_value,new_value,created_at")
      .in("entity_type", ["support_conversation", "support_faq"])
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);

    const asRecord = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
    const actorIds = [...new Set((data ?? []).flatMap((row) => {
      const previous = asRecord(row.previous_value);
      const next = asRecord(row.new_value);
      return [row.actor_user_id, previous["assigned_to"], next["assigned_to"]].filter((id): id is string => typeof id === "string" && id.length > 0);
    }))];
    const displayNames = new Map<string, string>();
    if (actorIds.length) {
      const { data: profiles, error: profileError } = await supabaseAdmin
        .from("profiles")
        .select("user_id,display_name")
        .in("user_id", actorIds);
      if (profileError) throw new Error(profileError.message);
      for (const profile of profiles ?? []) {
        if (profile.user_id) displayNames.set(profile.user_id, profile.display_name?.trim() || "Administrador");
      }
    }

    return (data ?? []).map((row) => {
      const previous = asRecord(row.previous_value);
      const next = asRecord(row.new_value);
      const previousAssignee = typeof previous["assigned_to"] === "string" ? previous["assigned_to"] : null;
      const nextAssignee = typeof next["assigned_to"] === "string" ? next["assigned_to"] : null;
      const assignmentSummary = row.action_type === "RUBI_SUPPORT_CONVERSATION_ASSIGNED"
        ? (previousAssignee ? displayNames.get(previousAssignee) ?? "Administrador" : "Sem responsável") + " → " + (nextAssignee ? displayNames.get(nextAssignee) ?? "Administrador" : "Sem responsável")
        : null;
      return {
      id: row.id,
      actionType: row.action_type,
      resourceLabel: row.entity_type === "support_faq" ? "Base de conhecimento" : "Atendimento",
      reference: row.entity_id ? row.entity_id.slice(0, 8) : null,
      actorLabel: row.actor_user_id ? displayNames.get(row.actor_user_id) ?? "Administrador" : "Ator não identificado",
      assignmentSummary,
      createdAt: row.created_at,
    };
    });
  });
