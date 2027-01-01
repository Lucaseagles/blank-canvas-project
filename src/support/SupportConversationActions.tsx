import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { assignAdminSupportConversation, resolveAdminSupportConversation } from "@/lib/admin-support.functions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Assignee = { userId: string; label: string; role: string };

function formatDate(value: string | null) {
  if (!value) return "Data indisponível";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Data indisponível" : date.toLocaleString("pt-BR");
}

export function SupportConversationActions({
  conversationId,
  assignedTo,
  assignedLabel,
  resolvedByLabel,
  resolvedAt,
  availableAssignees,
  resolved,
  resolutionReason,
  onChanged,
}: {
  conversationId: string;
  assignedTo: string | null;
  assignedLabel: string | null;
  resolvedByLabel: string | null;
  resolvedAt: string | null;
  availableAssignees: Assignee[];
  resolved: boolean;
  resolutionReason: string | null;
  onChanged: () => Promise<void> | void;
}) {
  const assign = useServerFn(assignAdminSupportConversation);
  const resolve = useServerFn(resolveAdminSupportConversation);
  const [selectedAssignee, setSelectedAssignee] = useState(assignedTo ?? "unassigned");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const saveAssignment = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await assign({ data: { conversationId, assignedTo: selectedAssignee === "unassigned" ? null : selectedAssignee } });
      setNotice("Responsável atualizado e ação auditada.");
      await onChanged();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível atualizar o responsável.");
    } finally {
      setSaving(false);
    }
  };

  const closeConversation = async () => {
    if (!reason.trim() || saving) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await resolve({ data: { conversationId, reason } });
      setReason("");
      setNotice("Solicitação encerrada com motivo e trilha de auditoria.");
      await onChanged();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível encerrar a solicitação.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-4 space-y-3 rounded-xl border border-border/70 bg-background/70 p-3" aria-label="Atribuição e encerramento da solicitação">
      <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="space-y-1 text-xs font-bold">
          <span>Responsável atual: {assignedLabel ?? "Não atribuída"}</span>
          <Select value={selectedAssignee} onValueChange={setSelectedAssignee} disabled={resolved || saving}>
            <SelectTrigger aria-label="Selecionar responsável"><SelectValue placeholder="Escolher responsável" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="unassigned">Sem responsável</SelectItem>
              {availableAssignees.map((person) => <SelectItem key={person.userId} value={person.userId}>{person.label} · {person.role === "owner" ? "Shadow Master" : "Suporte"}</SelectItem>)}
            </SelectContent>
          </Select>
        </label>
        <button type="button" onClick={() => void saveAssignment()} disabled={resolved || saving || selectedAssignee === (assignedTo ?? "unassigned")} className="min-h-10 rounded-xl border border-primary/30 px-4 py-2 text-xs font-bold text-primary disabled:opacity-40">Salvar atribuição</button>
      </div>
      {resolved ? (
        <div className="rounded-lg bg-muted/60 p-3 text-xs">
          <p className="font-bold">Encerrada em {formatDate(resolvedAt)} · {resolvedByLabel ?? "Responsável não disponível"}</p>
          <p className="mt-1 font-bold">Motivo do encerramento</p>
          <p className="mt-1 whitespace-pre-wrap">{resolutionReason || "Motivo histórico não registrado."}</p>
        </div>
      ) : (
        <div className="space-y-2">
          <label className="block space-y-1 text-xs font-bold">
            <span>Motivo para encerrar a solicitação</span>
            <textarea value={reason} onChange={(event) => setReason(event.target.value)} maxLength={1000} rows={2} className="w-full rounded-xl border border-border/70 bg-background p-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-primary" placeholder="Registre o motivo de encerramento…" />
          </label>
          <button type="button" onClick={() => void closeConversation()} disabled={saving || !reason.trim()} className="min-h-10 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-40">{saving ? "Salvando…" : "Encerrar solicitação"}</button>
        </div>
      )}
      {notice && <p role="status" className="text-xs text-emerald-600">{notice}</p>}
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </section>
  );
}
