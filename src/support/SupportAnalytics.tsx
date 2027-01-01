import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookOpen, CheckCircle2, MessageCircle, RefreshCw, Search, Send, Users, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminSupportAnalytics } from "@/lib/admin-support.functions";
import { SupportHumanReplies } from "@/support/SupportHumanReplies";
import { SupportConversationActions } from "@/support/SupportConversationActions";

interface SupportMessage { id?: string; type?: "bot" | "user" | string; text?: string; source?: string; }
interface Conversation {
  id: string;
  consumerLabel: string;
  assignedTo: string | null;
  assignedLabel: string | null;
  resolvedBy: string | null;
  resolvedByLabel: string | null;
  resolution_reason: string | null;
  resolved_at: string | null;
  messages: unknown;
  resolved: boolean | null;
  whatsapp_handoff: boolean | null;
  created_at: string;
  updated_at?: string | null;
}

function parseMessages(value: unknown): SupportMessage[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((message): SupportMessage[] => {
    if (typeof message !== "object" || message === null || Array.isArray(message)) return [];
    const candidate = message as Record<string, unknown>;
    const id = candidate["id"];
    const type = candidate["type"];
    const text = candidate["text"];
    const source = candidate["source"];
    return [{
      ...(typeof id === "string" ? { id } : {}),
      ...(typeof type === "string" ? { type } : {}),
      ...(typeof text === "string" ? { text } : {}),
      ...(typeof source === "string" ? { source } : {}),
    }];
  });
}
function userMessageCount(messages: unknown) {
  return parseMessages(messages).filter((message) => message.type === "user").length;
}
function messageCount(messages: unknown) { return parseMessages(messages).length; }
function latestMessage(messages: unknown) {
  const items = parseMessages(messages);
  const last = items.at(-1);
  if (!last?.text?.trim()) return "Nenhuma mensagem registrada.";
  const prefix = last.type === "user" ? "Consumidor" : last.type === "bot" ? "Assistente" : "Origem não identificada";
  return `${prefix}: ${last.text.trim()}`;
}
function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Data indisponível" : date.toLocaleString("pt-BR");
}

export function SupportAnalytics() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [faqCount, setFaqCount] = useState(0);
  const [activeUserCount, setActiveUserCount] = useState(0);
  const [availableAssignees, setAvailableAssignees] = useState<{ userId: string; label: string; role: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "open" | "resolved">("open");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(30);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminSupportAnalytics({ data: { limit: 500 } });
      setConversations(result.conversations as Conversation[]);
      setFaqCount(result.faqCount);
      setActiveUserCount(result.activeUserCount);
      setAvailableAssignees(result.availableAssignees);
    } catch (err) {
      console.error("Erro ao carregar analytics do suporte:", err);
      setError("Não foi possível carregar as análises agora.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const total = conversations.length;
  const resolved = conversations.filter((conversation) => conversation.resolved === true).length;
  const humanResolved = conversations.filter((conversation) => conversation.resolved === true && Boolean(conversation.resolved_at && conversation.resolvedBy && conversation.resolution_reason)).length;
  const handoffs = conversations.filter((conversation) => conversation.whatsapp_handoff === true).length;
  const questions = conversations.reduce((sum, conversation) => sum + userMessageCount(conversation.messages), 0);
  const avgMessages = total ? conversations.reduce((sum, conversation) => sum + messageCount(conversation.messages), 0) / total : 0;
  const cards = [
    { title: "Conversas", value: total.toLocaleString("pt-BR"), icon: MessageCircle, detail: "Até 500 registros recentes" },
    { title: "Perguntas", value: questions.toLocaleString("pt-BR"), icon: Activity, detail: "Mensagens de usuários" },
    { title: "Marcadas como resolvidas", value: resolved.toLocaleString("pt-BR"), icon: CheckCircle2, detail: "Inclui registros antigos sem evidência completa" },
    { title: "Encerradas com registro humano", value: humanResolved.toLocaleString("pt-BR"), icon: CheckCircle2, detail: "Data, responsável e motivo registrados" },
    { title: "WhatsApp", value: handoffs.toLocaleString("pt-BR"), icon: Send, detail: "Handoffs registrados" },
    { title: "Usuários", value: activeUserCount.toLocaleString("pt-BR"), icon: Users, detail: "Em até 500 conversas recentes" },
    { title: "Base ativa", value: faqCount.toLocaleString("pt-BR"), icon: BookOpen, detail: "Artigos disponíveis" },
  ];

  const filteredConversations = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return conversations
      .filter((conversation) => filter === "all" || (filter === "open" ? conversation.resolved !== true : conversation.resolved === true))
      .filter((conversation) => {
        if (!normalizedQuery) return true;
        return parseMessages(conversation.messages).some((message) => {
          const text = (message.text ?? "").toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
          return text.includes(normalizedQuery);
        });
      })
      .sort((a, b) => new Date(b.updated_at ?? b.created_at).getTime() - new Date(a.updated_at ?? a.created_at).getTime());
  }, [conversations, filter, searchQuery]);
  const visibleConversations = filteredConversations.slice(0, visibleCount);

  if (loading) return <div className="flex min-h-40 items-center justify-center rounded-3xl border border-border/60 bg-card/50 p-8 text-sm font-bold text-muted-foreground"><RefreshCw className="mr-2 h-4 w-4 animate-spin" />Carregando análises...</div>;
  if (error) return <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6 text-sm font-semibold text-destructive">{error}<button type="button" onClick={() => void load()} className="ml-3 underline">Tentar novamente</button></div>;

  return (
    <section className="space-y-6" aria-label="Análises do suporte">
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-black uppercase italic tracking-tight">Performance do Suporte</h2><p className="mt-1 text-xs text-muted-foreground">Métricas calculadas dos registros de conversa. Registros antigos podem conter apenas o sinalizador; novas resoluções registram responsável, data e motivo.</p></div>
        <button type="button" onClick={() => void load()} className="inline-flex h-9 items-center gap-2 rounded-xl border border-border/70 px-3 text-xs font-bold hover:bg-muted"><RefreshCw className="h-4 w-4" />Atualizar</button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => <Card key={card.title} className="rounded-3xl border-glass-border bg-glass-fallback backdrop-blur-xl"><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3"><CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{card.title}</CardTitle><card.icon className="h-4 w-4 text-primary" /></CardHeader><CardContent><div className="text-3xl font-black tracking-tighter">{card.value}</div><p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">{card.detail}</p></CardContent></Card>)}
      </div>
      <Card className="rounded-3xl border-glass-border bg-glass-fallback backdrop-blur-xl">
        <CardHeader><CardTitle className="text-sm font-black uppercase tracking-widest">Profundidade média</CardTitle></CardHeader>
        <CardContent><div className="flex items-end gap-3"><span className="text-4xl font-black tracking-tighter">{avgMessages.toFixed(1)}</span><span className="pb-1 text-xs font-bold text-muted-foreground">mensagens por conversa</span></div><p className="mt-3 text-xs text-muted-foreground">A métrica usa as conversas carregadas para esta análise.</p></CardContent>
      </Card>

      <Card className="rounded-3xl border-glass-border bg-glass-fallback backdrop-blur-xl">
        <CardHeader className="space-y-3">
          <div><CardTitle className="text-sm font-black uppercase tracking-widest">Fila de conversas</CardTitle><p className="mt-1 text-xs text-muted-foreground">Atendimento humano com autoria, atribuição, transferência e encerramento auditados. Prioridade e SLA permanecem sem definição aprovada.</p></div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => { setSearchQuery(event.target.value); setVisibleCount(30); }}
              placeholder="Buscar no conteúdo das conversas..."
              aria-label="Buscar no conteúdo das conversas"
              className="h-11 w-full rounded-xl border border-border/70 bg-background pl-10 pr-10 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-primary"
            />
            {searchQuery && <button type="button" onClick={() => { setSearchQuery(""); setVisibleCount(30); }} aria-label="Limpar busca" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted"><X className="h-4 w-4" /></button>}
          </div>
          <p className="text-xs text-muted-foreground" aria-live="polite">{filteredConversations.length} conversa(s) encontrada(s) entre os até 500 registros carregados.</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar conversas">
            {([{ value: "open", label: "Não marcadas como resolvidas" }, { value: "all", label: "Todas" }, { value: "resolved", label: "Marcadas como resolvidas" }] as const).map((item) => <button key={item.value} type="button" aria-pressed={filter === item.value} onClick={() => { setFilter(item.value); setVisibleCount(30); }} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${filter === item.value ? "border-primary bg-primary text-primary-foreground" : "border-border/70 text-muted-foreground hover:bg-muted"}`}>{item.label}</button>)}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {visibleConversations.length === 0 ? <p className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">Nenhuma conversa neste filtro.</p> : visibleConversations.map((conversation) => {
            const activity = conversation.updated_at ?? conversation.created_at;
            const messages = parseMessages(conversation.messages);
            return <details key={conversation.id} className="group rounded-2xl border border-border/70 bg-background/60 p-4">
              <summary className="flex cursor-pointer list-none flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-black">Conversa {conversation.id.slice(0, 8)}</span><span className="text-[10px] font-semibold text-muted-foreground">Consumidor: {conversation.consumerLabel}</span><span className={`rounded-full px-2 py-1 text-[10px] font-black uppercase ${conversation.resolved ? "bg-emerald-500/10 text-emerald-600" : conversation.assignedTo ? "bg-amber-500/10 text-amber-700" : "bg-sky-500/10 text-sky-600"}`}>{conversation.resolved ? "Encerrada" : conversation.assignedTo ? "Em atendimento" : "Pendente"}</span>{conversation.assignedLabel && <span className="text-[10px] font-semibold text-muted-foreground">Responsável: {conversation.assignedLabel}</span> }{conversation.whatsapp_handoff && <span className="rounded-full bg-primary/10 px-2 py-1 text-[10px] font-black uppercase text-primary">WhatsApp</span>}</div><p className="mt-2 line-clamp-2 break-words text-sm text-muted-foreground">{latestMessage(conversation.messages)}</p></div>
                <span className="shrink-0 text-[10px] font-medium text-muted-foreground">{formatDate(activity)}</span>
              </summary>
              <div className="mt-4 space-y-2 border-t border-border/60 pt-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{messages.length} mensagens · {userMessageCount(conversation.messages)} perguntas</p>
                {messages.map((message, index) => <div key={message.id ?? index} className={`max-w-[92%] rounded-xl p-3 text-sm ${message.type === "user" ? "ml-auto bg-primary/10" : "bg-muted/70"}`}><p className="mb-1 text-[10px] font-black uppercase text-muted-foreground">{message.type === "user" ? "Consumidor" : message.type === "bot" ? "Assistente" : "Origem não identificada"}</p><p className="whitespace-pre-wrap break-words">{message.text ?? "Mensagem sem texto disponível."}</p></div>)}
                <SupportConversationActions
                  conversationId={conversation.id}
                  assignedTo={conversation.assignedTo}
                  assignedLabel={conversation.assignedLabel}
                  resolvedByLabel={conversation.resolvedByLabel}
                  resolvedAt={conversation.resolved_at}
                  availableAssignees={availableAssignees}
                  resolved={conversation.resolved === true}
                  resolutionReason={conversation.resolution_reason}
                  onChanged={load}
                />
                {!conversation.resolved && <SupportHumanReplies conversationId={conversation.id} />}
              </div>
            </details>;
          })}
          {visibleCount < filteredConversations.length && <button type="button" onClick={() => setVisibleCount((count) => Math.min(count + 30, filteredConversations.length))} className="w-full rounded-xl border border-border/70 px-4 py-3 text-xs font-bold transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">Carregar mais conversas ({filteredConversations.length - visibleCount} restantes)</button>}
          <p className="text-[10px] text-muted-foreground">Exibindo {visibleConversations.length} de {filteredConversations.length} conversas encontradas, dentre os 500 registros mais recentes carregados. Busca local no conteúdo carregado; IDs são abreviados e identificadores de usuário não são exibidos.</p>
        </CardContent>
      </Card>
    </section>
  );
}
