import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listAdminSupportHumanReplies, createAdminSupportHumanReply } from "@/lib/admin-support.functions";

type Reply = { id: string; body: string; created_at: string };

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Data indisponível" : date.toLocaleString("pt-BR");
}

export function SupportHumanReplies({ conversationId }: { conversationId: string }) {
  const listReplies = useServerFn(listAdminSupportHumanReplies);
  const createReply = useServerFn(createAdminSupportHumanReply);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setReplies(await listReplies({ data: { conversationId } }));
      setLoaded(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível carregar as respostas.");
    } finally {
      setLoading(false);
    }
  };


  const send = async () => {
    if (!body.trim() || sending) return;
    setSending(true);
    setError(null);
    setNotice(null);
    try {
      await createReply({ data: { conversationId, body } });
      setBody("");
      setNotice("Resposta registrada com autoria e trilha de auditoria.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível enviar a resposta.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-4 space-y-3 border-t border-border/60 pt-3">
      <div className="space-y-2">
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Respostas humanas · Equipe RUBI</p>
        {!loaded && !loading ? <button type="button" onClick={() => void load()} className="rounded-xl border px-3 py-2 text-xs font-bold">Carregar respostas registradas</button> : loading ? <p className="text-xs text-muted-foreground">Carregando respostas…</p> : replies.length ? replies.map((reply) => (
          <div key={reply.id} className="rounded-xl border border-primary/15 bg-primary/5 p-3">
            <p className="mb-1 text-[10px] font-bold text-muted-foreground">Equipe RUBI · {formatDate(reply.created_at)}</p>
            <p className="whitespace-pre-wrap break-words text-sm">{reply.body}</p>
          </div>
        )) : <p className="text-xs text-muted-foreground">Nenhuma resposta humana registrada nesta conversa.</p>}
      </div>
      <label className="block space-y-1 text-xs font-bold">
        <span>Responder ao consumidor (Owner ou Administrador de Suporte autorizado)</span>
        <textarea value={body} onChange={(event) => setBody(event.target.value)} maxLength={5000} rows={3} className="w-full rounded-xl border border-border/70 bg-background p-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-primary" placeholder="Escreva uma resposta clara e respeitosa…" />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={sending || !body.trim()} onClick={() => void send()} className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-50">{sending ? "Enviando…" : "Enviar resposta"}</button>
        <button type="button" disabled={loading || sending} onClick={() => void load()} className="rounded-xl border px-4 py-2 text-xs font-bold disabled:opacity-50">Atualizar</button>
        {notice && <span role="status" className="text-xs text-emerald-600">{notice}</span>}
      </div>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
