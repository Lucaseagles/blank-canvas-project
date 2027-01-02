import * as React from "react";
import "./SupportFloatingBubble.css";
import { Bot, ChevronDown, Headset, Loader2, MessageCircle, Phone, Send, Sparkles, User, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { createSupportConversationPersister } from "@/lib/support-conversation-persistence";

type SupportMessage = { id: string; type: "bot" | "user"; text: string; source?: "faq" | "ai" | "fallback" | "error" };
type FAQ = { question: string; answer: string; keywords: string[] | null; priority: number };
type HumanReply = { id: string; conversation_id: string; conversationCreatedAt: string | null; body: string; created_at: string };
type SupportHistory = { id: string; created_at: string; messages: SupportMessage[] };

function normalizeSupportHistoryMessages(value: unknown): SupportMessage[] {
  let parsed = value;
  if (typeof parsed === "string") {
    try { parsed = JSON.parse(parsed); } catch { return []; }
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.flatMap((item, index) => {
    if (!item || typeof item !== "object") return [];
    const record = item as Record<string, unknown>;
    const type = record["type"];
    const text = record["text"];
    const id = record["id"];
    if ((type !== "user" && type !== "bot") || typeof text !== "string") return [];
    return [{ id: typeof id === "string" ? id : "history-" + index, type, text: text.slice(0, 5000) } as SupportMessage];
  });
}

const FALLBACK_FAQS: FAQ[] = [
  { question: "Como funciona o link de afiliado?", answer: "Nós ajudamos você a descobrir produtos e ofertas. Ao clicar no link de afiliado, você é direcionado ao marketplace de origem para concluir a compra por lá. 🎯", keywords: ["afiliado", "link", "como funciona"], priority: 10 },
  { question: "Como funciona o alerta de preço?", answer: "Você pode monitorar um produto e definir um preço-alvo. Quando houver uma oportunidade compatível, o sistema pode gerar um alerta para você. 📉", keywords: ["alerta", "preço", "monitorar", "preco"], priority: 9 },
  { question: "Como salvar um produto?", answer: "Abra o produto e use o botão de favoritos. Seus produtos salvos ficam disponíveis no seu espaço de Favoritos. ❤️", keywords: ["favorito", "salvar", "salvos"], priority: 8 },
  { question: "O que é prova social?", answer: "São sinais baseados em eventos reais do sistema, usados para contextualizar interesse e atividade sobre produtos. Quando não há lastro suficiente, o sistema não deve fabricar números. 📊", keywords: ["prova social", "compras", "interesse"], priority: 7 },
  { question: "O que são pontos?", answer: "Pontos são recompensas da mecânica de gamificação. Eles podem ser obtidos por ações elegíveis e usados dentro das experiências de progresso, missões e badges. 🏆", keywords: ["pontos", "gamificação", "badge", "missão", "recompensa"], priority: 7 },
  { question: "Como comprar um produto?", answer: "Escolha o produto e use o botão para ir ao marketplace. A compra é finalizada na plataforma de origem; este app não simula checkout ou confirmação de compra. 🛍️", keywords: ["comprar", "compra", "checkout", "produto", "marketplace"], priority: 8 },
  { question: "Como funcionam os vídeos?", answer: "Os vídeos podem apresentar produtos e direcionar você para a plataforma de origem. O app não afirma que uma compra ocorreu apenas porque você assistiu ou clicou. 🎬", keywords: ["vídeo", "videos", "video", "tiktok", "shopee"], priority: 6 },
];

function getSessionId() {
  const key = "support_ai_session_id";
  const existing = window.localStorage.getItem(key);
  if (existing) return existing;
  const created = crypto.randomUUID();
  window.localStorage.setItem(key, created);
  return created;
}

export function SupportFloatingBubble() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [isTyping, setIsTyping] = React.useState(false);
  const [faqs, setFaqs] = React.useState<FAQ[]>(FALLBACK_FAQS);
  const [whatsappNumber, setWhatsappNumber] = React.useState("5581995734813");
  React.useEffect(() => {
    const pendingOpenKey = "rubi_open_support_after_hydration";
    const openSupport = () => {
      setIsOpen(true);
      try { window.sessionStorage.removeItem(pendingOpenKey); } catch { /* storage may be unavailable */ }
    };
    window.addEventListener("rubi:open-support", openSupport);
    try {
      if (window.sessionStorage.getItem(pendingOpenKey) === "1") openSupport();
    } catch { /* storage may be unavailable */ }
    return () => window.removeEventListener("rubi:open-support", openSupport);
  }, []);

  const conversationPersister = React.useMemo(() => createSupportConversationPersister({
    getUser: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      return user ? { id: user.id } : null;
    },
    loadLatest: async (userId) => {
      const { data, error } = await (supabase as any)
        .from("support_conversations")
        .select("id,messages")
        .eq("user_id", userId)
        .eq("resolved", false)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data ? { id: data.id, messages: Array.isArray(data.messages) ? data.messages : [] } : null;
    },
    insert: async ({ userId, messages: nextMessages, handoff }) => {
      const { data, error } = await (supabase as any)
        .from("support_conversations")
        .insert({ user_id: userId, messages: nextMessages, whatsapp_handoff: handoff })
        .select("id")
        .single();
      if (error) throw error;
      return data?.id ?? null;
    },
    update: async ({ conversationId, userId, messages: nextMessages, handoff }) => {
      const { data, error } = await (supabase as any)
        .from("support_conversations")
        .update({ messages: nextMessages, whatsapp_handoff: handoff })
        .eq("id", conversationId)
        .eq("user_id", userId)
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data?.id) throw new Error("Support conversation was not updated or access was denied");
    },
  }), []);
  const persistConversation = React.useCallback(
    (nextMessages: SupportMessage[], handoff = false, expectedUserId: string | null = authContextRef.current.userId) => conversationPersister.persist(nextMessages, handoff, expectedUserId),
    [conversationPersister],
  );
  const [isHandoffPending, setIsHandoffPending] = React.useState(false);
  const [handoffError, setHandoffError] = React.useState<string | null>(null);
  const [messages, setMessages] = React.useState<SupportMessage[]>([{ id: "welcome", type: "bot", text: "Olá! Como posso ajudar você hoje? 👋" }]);
  const [humanReplies, setHumanReplies] = React.useState<HumanReply[]>([]);
  const [authUserId, setAuthUserId] = React.useState<string | null>(null);
  const [supportHistory, setSupportHistory] = React.useState<SupportHistory[]>([]);
  const [humanRepliesLoading, setHumanRepliesLoading] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const authContextRef = React.useRef<{ userId: string | null; generation: number }>({ userId: null, generation: 0 });

  const loadHumanReplies = React.useCallback(async () => {
    const generation = authContextRef.current.generation;
    setHumanRepliesLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setHumanReplies([]); setSupportHistory([]); return; }
      const { data: conversations, error: conversationError } = await (supabase as any)
        .from("support_conversations")
        .select("id,created_at,resolved,messages")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(10);
      if (conversationError) throw conversationError;
      const conversationIds = Array.isArray(conversations) ? conversations.map((conversation: { id: string }) => conversation.id) : [];
      if (!conversationIds.length) { setHumanReplies([]); setSupportHistory([]); return; }
      const nextSupportHistory = (conversations ?? []).filter((conversation: { resolved?: boolean }) => conversation.resolved === true).map((conversation: { id: string; created_at: string; messages: unknown }) => ({ id: conversation.id, created_at: conversation.created_at, messages: normalizeSupportHistoryMessages(conversation.messages) }));
      const conversationDates = new Map((conversations ?? []).map((conversation: { id: string; created_at: string }) => [conversation.id, conversation.created_at]));
      const { data, error } = await (supabase as any)
        .from("support_conversation_replies")
        .select("id,conversation_id,body,created_at")
        .in("conversation_id", conversationIds)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(200);
      if (error) throw error;
      const { data: currentAuth } = await supabase.auth.getUser();
      if (generation !== authContextRef.current.generation || currentAuth.user?.id !== user.id || (authContextRef.current.userId && authContextRef.current.userId !== user.id)) return;
      setSupportHistory(nextSupportHistory);
      setHumanReplies(Array.isArray(data) ? [...data].reverse().map((reply: { id: string; conversation_id: string; body: string; created_at: string }) => ({
        ...reply,
        conversationCreatedAt: conversationDates.get(reply.conversation_id) ?? null,
      })) as HumanReply[] : []);
    } catch (error) {
      console.error("Support human replies load failed", error);
    } finally {
      setHumanRepliesLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (isOpen && authUserId) void loadHumanReplies();
  }, [isOpen, authUserId, loadHumanReplies]);

  React.useEffect(() => {
    let cancelled = false;

    const syncConversationForCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const nextUserId = user?.id ?? null;
      if (nextUserId !== authContextRef.current.userId) {
        authContextRef.current = { userId: nextUserId, generation: authContextRef.current.generation + 1 };
        setAuthUserId(nextUserId);
        setMessages([{ id: "welcome", type: "bot", text: "Olá! Como posso ajudar você hoje? 👋" }]);
        setIsTyping(false);
        setIsHandoffPending(false);
        setHandoffError(null);
        setHumanReplies([]);
        setSupportHistory([]);
      }
      const generation = authContextRef.current.generation;
      if (!nextUserId) return;

      const savedMessages = await conversationPersister.resume();
      if (!cancelled && generation === authContextRef.current.generation && authContextRef.current.userId === nextUserId && savedMessages?.length) {
        setMessages(savedMessages);
      }
    };

    void syncConversationForCurrentUser().catch((error) => console.error("Support conversation resume failed", error));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUserId = session?.user?.id ?? null;
      if (nextUserId !== authContextRef.current.userId) {
        authContextRef.current = { userId: nextUserId, generation: authContextRef.current.generation + 1 };
        setAuthUserId(nextUserId);
        setMessages([{ id: "welcome", type: "bot", text: "Olá! Como posso ajudar você hoje? 👋" }]);
        setIsTyping(false);
        setIsHandoffPending(false);
        setHandoffError(null);
        setHumanReplies([]);
        setSupportHistory([]);
      }
      // Defer the session read until Supabase finishes its auth-state callback.
      void Promise.resolve().then(() => syncConversationForCurrentUser()).catch((error) => {
        console.error("Support conversation resume after auth change failed", error);
      });
    });

    const loadSupportConfig = async () => {
      const [faqResult, configResult] = await Promise.allSettled([
        (supabase as any).from("support_faq").select("question, answer, keywords, priority").eq("is_active", true).order("priority", { ascending: false }),
        (supabase as any).from("whatsapp_config").select("public_phone_number, is_active").eq("is_active", true).limit(1).maybeSingle(),
      ]);
      if (cancelled) return;

      if (faqResult.status === "fulfilled" && !faqResult.value.error) {
        const faqData = faqResult.value.data;
        if (Array.isArray(faqData) && faqData.length > 0) setFaqs(faqData as FAQ[]);
      } else {
        console.error("Support FAQ load failed; keeping built-in FAQ", faqResult.status === "rejected" ? faqResult.reason : faqResult.value.error);
      }

      const configuredNumber = configResult.status === "fulfilled" && !configResult.value.error
        ? configResult.value.data?.public_phone_number
        : null;
      if (configResult.status === "rejected" || (configResult.status === "fulfilled" && configResult.value.error)) {
        console.error("Support WhatsApp configuration load failed; using environment fallback", configResult.status === "rejected" ? configResult.reason : configResult.value.error);
      }
      const number = configuredNumber ?? import.meta.env["VITE_SUPPORT_WHATSAPP_NUMBER"];
      if (number) setWhatsappNumber(String(number).replace(/\D/g, ""));
    };
    void loadSupportConfig();
    return () => {
      cancelled = true;
      authContextRef.current = { ...authContextRef.current, generation: authContextRef.current.generation + 1 };
      subscription.unsubscribe();
    };
  }, []);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const callSupportAI = React.useCallback(async (question: string) => {
    const sessionId = getSessionId();
    const { data, error } = await supabase.functions.invoke("support-ai", { body: { question, sessionId } });
    if (error) throw error;
    if (!data?.answer) throw new Error("Resposta vazia do suporte");
    return data as { answer: string; source: "faq" | "ai" | "fallback" | "error"; confidence?: number; model?: string };
  }, []);

  const handleSendMessage = async (suggestedQuestion?: string) => {
    const question = (suggestedQuestion ?? input).trim();
    if (!question || isTyping) return;
    const operationContext = { ...authContextRef.current };
    const isCurrentOperation = () => operationContext.generation === authContextRef.current.generation && operationContext.userId === authContextRef.current.userId;
    const userMessage: SupportMessage = { id: crypto.randomUUID(), type: "user", text: question };
    const withUser = [...messages, userMessage];
    setMessages(withUser);
    setInput("");
    setIsTyping(true);
    void persistConversation(withUser, false, operationContext.userId).catch((error) => console.error("Support conversation persistence failed", error));

    try {
      const result = await callSupportAI(question);
      if (!isCurrentOperation()) return;
      const botMessage: SupportMessage = { id: crypto.randomUUID(), type: "bot", text: result.answer, source: result.source };
      const nextMessages = [...withUser, botMessage];
      setMessages(nextMessages);
      void persistConversation(nextMessages, false, operationContext.userId).catch((error) => console.error("Support conversation persistence failed", error));
    } catch (error) {
      if (!isCurrentOperation()) return;
      console.error("Support AI request failed", error);
      const fallback = "Ainda não consegui responder com segurança. Posso encaminhar você para um humano pelo WhatsApp para receber atendimento. 👇";
      const nextMessages = [...withUser, { id: crypto.randomUUID(), type: "bot" as const, text: fallback, source: "error" as const }];
      setMessages(nextMessages);
      void persistConversation(nextMessages, false, operationContext.userId).catch((error) => console.error("Support conversation persistence failed", error));
    } finally {
      if (isCurrentOperation()) setIsTyping(false);
    }
  };

  const handleWhatsApp = async () => {
    if (!whatsappNumber || isHandoffPending) return;
    const operationContext = { ...authContextRef.current };
    setIsHandoffPending(true);
    setHandoffError(null);
    try {
      // Persist the handoff only for the identity that initiated it.
      const persisted = await persistConversation(messages, true, operationContext.userId);
      if (operationContext.generation !== authContextRef.current.generation || operationContext.userId !== authContextRef.current.userId) return;
      const message = persisted
        ? "Olá! Preciso de ajuda com o Hub Eagles."
        : "Olá! Preciso de ajuda com o Hub Eagles. Estou acessando sem login e meu histórico de conversa não foi salvo no RUBI.";
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
      window.location.assign(whatsappUrl);
    } catch (error) {
      if (operationContext.generation !== authContextRef.current.generation || operationContext.userId !== authContextRef.current.userId) return;
      console.error("Support WhatsApp handoff could not be persisted", error);
      setHandoffError("Não foi possível registrar seu encaminhamento agora. Tente novamente ou continue pelo atendimento aqui.");
      setIsHandoffPending(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen} aria-controls="support-floating-chat" aria-label={isOpen ? "Fechar suporte" : "Abrir suporte"} className={cn("fixed bottom-[112px] right-4 z-[110] flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-primary text-primary-foreground shadow-2xl shadow-primary/30 transition-all duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:bottom-10 md:right-6", isOpen && "rotate-0 bg-foreground text-background")}>
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
      {isOpen && (
        <section id="support-floating-chat" aria-label="Central de suporte" className="fixed bottom-[148px] right-3 z-[109] flex h-[min(620px,72vh)] w-[min(390px,calc(100vw-24px))] flex-col overflow-hidden rounded-[28px] border border-white/10 bg-background/95 shadow-2xl shadow-black/30 backdrop-blur-2xl md:bottom-[88px] md:right-6">
          <header className="flex shrink-0 items-center justify-between border-b border-white/10 bg-primary/10 px-5 py-4">
            <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/15 text-primary"><Bot className="h-5 w-5" /></div><div><p className="font-black tracking-tight">Atendimento Inteligente</p><p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Base + IA ativa</p></div></div>
            <button type="button" onClick={() => setIsOpen(false)} aria-label="Minimizar suporte" className="flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted"><ChevronDown className="h-5 w-5" /></button>
          </header>
          <div role="log" aria-live="polite" aria-relevant="additions" aria-label="Mensagens da conversa" className="flex-1 space-y-3 overflow-y-auto px-4 py-4 overscroll-contain">
            {messages.map((message) => <div key={message.id} className={cn("flex max-w-[90%] gap-2", message.type === "user" && "ml-auto flex-row-reverse")}><div className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted", message.type === "user" && "bg-primary text-primary-foreground")}>{message.type === "bot" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}</div><div className={cn("whitespace-pre-line rounded-2xl rounded-tl-md bg-muted px-3.5 py-2.5 text-sm leading-relaxed", message.type === "user" && "rounded-tr-md rounded-tl-2xl bg-primary text-primary-foreground")}>{message.text}</div></div>)}
            {humanReplies.map((reply) => <div key={reply.id} className="flex max-w-[90%] gap-2">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Headset className="h-4 w-4" /></div>
              <div className="rounded-2xl rounded-tl-md border border-primary/20 bg-primary/5 px-3.5 py-2.5 text-sm leading-relaxed">
                <p className="mb-1 text-[10px] font-black uppercase tracking-wide text-primary">Equipe RUBI · Atendimento humano</p><p className="mb-1 text-[9px] text-muted-foreground">Solicitação iniciada: {reply.conversationCreatedAt ? new Date(reply.conversationCreatedAt).toLocaleDateString("pt-BR") : "Data indisponível"}</p>
                <p className="whitespace-pre-line">{reply.body}</p>
              </div>
            </div>)}
            {supportHistory.length > 0 && <details className="rounded-xl border border-border/70 bg-background/70 p-3">
              <summary className="cursor-pointer text-xs font-bold">{"Solicitações anteriores (" + supportHistory.length + ")"}</summary>
              <div className="mt-3 space-y-2">
                {supportHistory.map((conversation) => <details key={conversation.id} className="rounded-lg bg-muted/50 p-2">
                  <summary className="cursor-pointer text-[11px] font-semibold">Encerrada · {new Date(conversation.created_at).toLocaleDateString("pt-BR")}</summary>
                  <div className="mt-2 space-y-2">
                    {conversation.messages.map((message) => <div key={message.id} className={cn("rounded-lg p-2 text-xs", message.type === "user" ? "ml-4 bg-primary/10" : "mr-4 bg-background")}>
                      <p className="mb-1 text-[9px] font-black uppercase text-muted-foreground">{message.type === "user" ? "Você" : "Assistente"}</p>
                      <p className="whitespace-pre-wrap break-words">{message.text}</p>
                    </div>)}
                    {!conversation.messages.length && <p className="text-[10px] text-muted-foreground">Histórico de mensagens indisponível.</p>}
                  </div>
                </details>)}
              </div>
            </details>}
            {humanRepliesLoading && <p className="text-center text-[10px] text-muted-foreground">Verificando respostas da equipe…</p>}
            {humanReplies.length > 0 && <button type="button" onClick={() => void loadHumanReplies()} className="mx-auto block rounded-full border px-3 py-1.5 text-[10px] font-bold text-muted-foreground hover:bg-muted">Atualizar respostas da equipe</button>}
            {isTyping && <div className="flex items-center gap-2 text-muted-foreground"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted"><Bot className="h-4 w-4" /></div><div className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-3 text-xs font-bold"><Loader2 className="h-4 w-4 animate-spin" /> Processando…</div></div>}
            {messages.length === 1 && !isTyping && faqs.length > 0 && (
              <div aria-label="Perguntas frequentes" className="space-y-2 pt-2">
                <p className="px-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Perguntas frequentes</p>
                <div className="flex flex-wrap gap-2">
                  {faqs.slice(0, 4).map((faq) => (
                    <button
                      key={faq.question}
                      type="button"
                      onClick={() => void handleSendMessage(faq.question)}
                      className="min-h-10 rounded-full border border-primary/20 bg-primary/5 px-3 py-2 text-left text-xs font-semibold text-foreground transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {faq.question}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="shrink-0 space-y-2 border-t border-white/10 bg-background/90 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold text-muted-foreground">Precisa de atendimento humano?</p>
              <button type="button" onClick={() => void handleWhatsApp()} disabled={!whatsappNumber || isHandoffPending} aria-label={whatsappNumber ? "Entrar no WhatsApp" : "WhatsApp não configurado"} title={whatsappNumber ? "Entrar no WhatsApp" : "WhatsApp não configurado"} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm transition-all hover:scale-105 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40">{isHandoffPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Phone className="h-4 w-4" />}</button>
            </div>
            {handoffError && <p role="alert" className="px-1 text-xs font-medium text-destructive">{handoffError}</p>}
            {isHandoffPending && <p role="status" className="px-1 text-xs text-muted-foreground">Registrando seu encaminhamento…</p>}
            <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-muted/40 p-1.5 focus-within:border-primary/40"><input value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void handleSendMessage(); } }} placeholder="Digite sua pergunta…" aria-label="Digite sua pergunta" className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground" maxLength={500} /><button type="button" onClick={() => void handleSendMessage()} disabled={!input.trim() || isTyping} aria-label="Enviar pergunta" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"><Send className="h-4 w-4" /></button></div>
            <p className="flex items-center justify-center gap-1 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground"><Sparkles className="h-3 w-3" /> Respostas baseadas na base cadastrada + IA controlada</p>
          </div>
        </section>
      )}
    </>
  );
}
