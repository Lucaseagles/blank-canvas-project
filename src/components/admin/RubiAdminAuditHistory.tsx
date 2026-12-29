import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { History, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminAuditLog } from "@/lib/admin-settings.functions";

type Props = { entityTypes: string[]; title?: string; description?: string };

export function RubiAdminAuditHistory({ entityTypes, title = "Histórico de alterações", description = "Ações administrativas registradas no log auditável." }: Props) {
  const getAudit = useServerFn(getAdminAuditLog);
  const query = useQuery({
    queryKey: ["rubi-admin-audit-history", entityTypes],
    queryFn: async () => {
      const batches = await Promise.all(entityTypes.map((entityType) => getAudit({ data: { page: 0, pageSize: 12, entityType } })));
      return batches.flatMap((batch) => batch.rows ?? [])
        .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 24);
    },
    retry: false,
  });

  return (
    <Card className="rounded-3xl border-glass-border bg-card/90 shadow-sm">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><CardTitle className="flex items-center gap-2 text-lg"><History className="h-5 w-5 text-primary" />{title}</CardTitle><p className="mt-1 text-sm text-muted-foreground">{description}</p></div>
          <Badge variant="outline" className="gap-1"><ShieldCheck className="h-3 w-3" /> Auditável</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {query.isLoading ? <p role="status" className="py-4 text-sm text-muted-foreground">Carregando histórico...</p>
          : query.isError ? <p role="alert" className="py-4 text-sm text-destructive">Não foi possível carregar o histórico.</p>
          : (query.data ?? []).length === 0 ? <p className="py-4 text-sm text-muted-foreground">Ainda não há alterações registradas.</p>
          : (query.data ?? []).map((entry: any) => <div key={entry.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-glass-border p-3"><div className="min-w-0"><p className="text-sm font-bold">{entry.action_type}</p><p className="text-xs text-muted-foreground">{entry.entity_type} · ação registrada</p></div><time className="text-xs tabular-nums text-muted-foreground">{new Date(entry.created_at).toLocaleString("pt-BR")}</time></div>)}
      </CardContent>
    </Card>
  );
}
