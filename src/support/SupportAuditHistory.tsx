import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { History, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSupportAuditHistory } from "@/lib/admin-support.functions";

const ACTION_LABELS: Record<string, string> = {
  RUBI_SUPPORT_HUMAN_REPLY_CREATED: "Resposta humana registrada",
  RUBI_SUPPORT_CONVERSATION_ASSIGNED: "Responsável atribuído ou transferido",
  RUBI_SUPPORT_CONVERSATION_RESOLVED: "Solicitação encerrada",
  RUBI_SUPPORT_FAQ_CREATED: "Artigo de ajuda criado",
  RUBI_SUPPORT_FAQ_UPDATED: "Artigo de ajuda atualizado",
  RUBI_SUPPORT_FAQ_STATUS_CHANGED: "Status do artigo de ajuda alterado",
  RUBI_SUPPORT_FAQ_DELETED: "Artigo de ajuda removido",
};

export function SupportAuditHistory() {
  const getHistory = useServerFn(getSupportAuditHistory);
  const query = useQuery({
    queryKey: ["rubi-support-audit-history"],
    queryFn: () => getHistory(),
    retry: false,
  });

  return (
    <Card className="rounded-3xl border-glass-border bg-card/90 shadow-sm">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg"><History className="h-5 w-5 text-primary" />Auditoria do suporte</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Últimas 100 ações de atendimento e base de conhecimento, sem expor IDs internos ou e-mails.</p>
          </div>
          <Badge variant="outline" className="gap-1"><ShieldCheck className="h-3 w-3" /> Log existente</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {query.isLoading ? <p role="status" className="py-4 text-sm text-muted-foreground">Carregando auditoria…</p>
          : query.isError ? <div className="space-y-3 py-4"><p role="alert" className="text-sm text-destructive">Não foi possível carregar a auditoria do suporte.</p><button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={() => void query.refetch()}>Tentar novamente</button></div>
          : (query.data ?? []).length === 0 ? <p className="py-4 text-sm text-muted-foreground">Ainda não há ações de suporte registradas.</p>
          : (query.data ?? []).map((entry) => <div key={entry.id} className="flex flex-col gap-2 rounded-xl border border-glass-border p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-bold">{ACTION_LABELS[entry.actionType] ?? entry.actionType}</p>
                <p className="text-xs text-muted-foreground">{entry.resourceLabel}{entry.reference ? " · Ref. " + entry.reference : ""} · {entry.actorLabel}</p>
                {entry.assignmentSummary && <p className="mt-1 text-xs text-primary">Transferência: {entry.assignmentSummary}</p>}
              </div>
              <time className="shrink-0 text-xs tabular-nums text-muted-foreground">{new Date(entry.createdAt).toLocaleString("pt-BR")}</time>
            </div>)}
      </CardContent>
    </Card>
  );
}
