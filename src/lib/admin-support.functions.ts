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
    const [{ data: conversations, error: conversationsError }, { count: faqCount, error: faqError }] = await Promise.all([
      supabaseAdmin.from("support_conversations").select("id,user_id,messages,resolved,whatsapp_handoff,created_at,updated_at").order("created_at", { ascending: false }).limit(data.limit),
      supabaseAdmin.from("support_faq").select("id", { count: "exact", head: true }).eq("is_active", true),
    ]);
    if (conversationsError) throw new Error(conversationsError.message);
    if (faqError) throw new Error(faqError.message);
    const consumerIds = [...new Set((conversations ?? []).map((row) => row.user_id).filter(Boolean))];
    const { data: profiles, error: profilesError } = consumerIds.length
      ? await supabaseAdmin.from("profiles").select("user_id,display_name").in("user_id", consumerIds)
      : { data: [], error: null };
    if (profilesError) throw new Error(profilesError.message);
    const profileLabels = new Map((profiles ?? []).map((profile) => [
      profile.user_id,
      typeof profile.display_name === "string" && profile.display_name.trim()
        ? profile.display_name.trim().slice(0, 120)
        : "Consumidor sem nome",
    ]));
    const sanitizedConversations = (conversations ?? []).map(({ user_id, ...conversation }) => ({
      ...conversation,
      consumerLabel: profileLabels.get(user_id) ?? "Consumidor sem nome",
      messages: sanitizeSupportMessages(conversation.messages),
    }));
    const activeUserCount = consumerIds.length;
    return { conversations: sanitizedConversations, activeUserCount, faqCount: Number(faqCount ?? 0) };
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
    return { id: replyId };
  });
