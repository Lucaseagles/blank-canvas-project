import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookOpen, CheckCircle2, MessageCircle, RefreshCw, Send, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminSupportAnalytics } from "@/lib/admin-support.functions";

interface SupportMessage { id?: string; type?: "bot" | "user" | string; text?: string; source?: string; }
interface Conversation {
  id: string;
  user_id: string | null;
  messages: unknown;
  resolved: boolean | null;
  whatsapp_handoff: boolean | null;
  created_at: string;
  updated_at?: string | null;
}

function parseMessages(value: unknown): SupportMessage[] {
  if (!Array.isArray(value)) return [];
  return value.filter((message): message is SupportMessage => typeof message === "object" && message !== null);
}
function userMessageCount(messages: unknown) {
  return parseMessages(messages).filter((message) => message.type === "user").length;
}
function messageCount(messages: unknown) { return parseMessages(messages).length; }
function latestMessage(messages: unknown) {
  const items = parseMessages(messages);
  const last = items.at(-1);
  if (!last?.text?.trim()) return "Nenhuma mensagem registrada.";
  const prefix = last.type === "user" ? "Consumidor" : "Assistente";
  return `${prefix}: ${last.text.trim()}`;
}
function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Data indisponível" : date.toLocaleString("pt-BR");
}

export function SupportAnalytics() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [faqCount, setFaqCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "open" | "resolved">("open");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminSupportAnalytics({ data: { limit: 500 } });
      setConversations(result.conversations as Conversation[]);
      setFaqCount(result.faqCount);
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
  const handoffs = conversations.filter((conversation) => conversation.whatsapp_handoff === true).length;
  const questions = conversations.reduce((sum, conversation) => sum + userMessageCount(conversation.messages), 0);
  const activeUsers = new Set(conversations.map((conversation) => conversation.user_id).filter(Boolean)).size;
  const avgMessages = total ? conversations.reduce((sum, conversation) => sum + messageCount(conversation.messages), 0) / total : 0;
  const resolutionRate = total ? (resolved / total) * 100 : 0;
  const cards = [
    { title: "Conversas", value: total.toLocaleString("pt-BR"), icon: MessageCircle, detail: "Até 500 registros recentes" },
    { title: "Perguntas", value: questions.toLocaleString("pt-BR"), icon: Activity, detail: "Mensagens de usuários" },
    { title: "Resolvidas", value: `${resolutionRate.toFixed(1)}%`, icon: CheckCircle2, detail: `${resolved} conversa(s)` },
    { title: "WhatsApp", value: handoffs.toLocaleString("pt-BR"), icon: Send, detail: "Handoffs registrados" },
    { title: "Usuários", value: activeUsers.toLocaleString("pt-BR"), icon: Users, detail: "Usuários identificados" },
    { title: "Base ativa", value: faqCount.toLocaleString("pt-BR"), icon: BookOpen, detail: "Artigos disponíveis" },
  ];

  const filteredConversations = useMemo(() => conversations
    .filter((conversation) => filter === "all" || (filter === "open" ? conversation.resolved !== true : conversation.resolved === true))
    .sort((a, b) => new Date(b.updated_at ?? b.created_at).getTime() - new Date(a.updated_at ?? a.created_at).getTime())
    .slice(0, 30), [conversations, filter]);

  if (loading) return <div className="flex min-h-40 items-center justify-center rounded-3xl border border-border/60 bg-card/50 p-8 text-sm font-bold text-muted-foreground"><RefreshCw className="mr-2 h-4 w-4 animate-spin" />Carregando análises...</div>;
  if (error) return <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6 text-sm font-semibold text-destructive">{error}<button type="button" onClick={() => void load()} className="ml-3 underline">Tentar novamente</button></div>;

  return (
    <section className="space-y-6" aria-label="Análises do suporte">
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-black uppercase italic tracking-tight">Performance do Suporte</h2><p className="mt-1 text-xs text-muted-foreground">Métricas calculadas diretamente dos registros de atendimento.</p></div>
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
          <div><CardTitle className="text-sm font-black uppercase tracking-widest">Fila de conversas</CardTitle><p className="mt-1 text-xs text-muted-foreground">Triagem administrativa em modo de consulta. Respostas humanas, atribuição e encerramento ainda não estão disponíveis.</p></div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar conversas">
            {([{ value: "open", label: "Abertas" }, { value: "all", label: "Todas" }, { value: "resolved", label: "Resolvidas" }] as const).map((item) => <button key={item.value} type="button" aria-pressed={filter === item.value} onClick={() => setFilter(item.value)} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${filter === item.value ? "border-primary bg-primary text-primary-foreground" : "border-border/70 text-muted-foreground hover:bg-muted"}`}>{item.label}</button>)}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredConversations.length === 0 ? <p className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">Nenhuma conversa neste filtro.</p> : filteredConversations.map((conversation) => {
            const activity = conversation.updated_at ?? conversation.created_at;
            const messages = parseMessages(conversation.messages);
            return <details key={conversation.id} className="group rounded-2xl border border-border/70 bg-background/60 p-4">
              <summary className="flex cursor-pointer list-none flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-xs font-black">Conversa {conversation.id.slice(0, 8)}</span><span className={`rounded-full px-2 py-1 text-[10px] font-black uppercase ${conversation.resolved ? "bg-emerald-500/10 text-emerald-600" : "bg-sky-500/10 text-sky-600"}`}>{conversation.resolved ? "Resolvida" : "Aberta"}</span>{conversation.whatsapp_handoff && <span className="rounded-full bg-primary/10 px-2 py-1 text-[10px] font-black uppercase text-primary">WhatsApp</span>}</div><p className="mt-2 line-clamp-2 break-words text-sm text-muted-foreground">{latestMessage(conversation.messages)}</p></div>
                <span className="shrink-0 text-[10px] font-medium text-muted-foreground">{formatDate(activity)}</span>
              </summary>
              <div className="mt-4 space-y-2 border-t border-border/60 pt-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{messages.length} mensagens · {userMessageCount(conversation.messages)} perguntas</p>
                {messages.map((message, index) => <div key={message.id ?? index} className={`max-w-[92%] rounded-xl p-3 text-sm ${message.type === "user" ? "ml-auto bg-primary/10" : "bg-muted/70"}`}><p className="mb-1 text-[10px] font-black uppercase text-muted-foreground">{message.type === "user" ? "Consumidor" : "Assistente"}</p><p className="whitespace-pre-wrap break-words">{message.text ?? "Mensagem sem texto disponível."}</p></div>)}
              </div>
            </details>;
          })}
          <p className="text-[10px] text-muted-foreground">Exibindo até 30 conversas por filtro, dentre os 500 registros mais recentes carregados. IDs são abreviados; identificadores de usuário não são exibidos.</p>
        </CardContent>
      </Card>
    </section>
  );
}
