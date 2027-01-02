import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { History, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminAuditLog } from "@/lib/admin-settings.functions";

type Props = { entityTypes: string[]; title?: string; description?: string };
const SAFE_FIELDS = ["name","title","label","term","synonym","item_key","href","module_key","module_name","badge_key","badge_name","badge_text","role","slug","status","is_active","is_enabled","display_order","icon_key","show_in_quick_actions","featured_priority","start_at","end_at","starts_at","ends_at","scheduled_for","expires_at","current_price","previous_price","discount","marketplace_id","image_count","duration_seconds","free_shipping","target_device","position","category_id","visibility"];

export function maskAdminAuditActor(entry: any): string {
  if (entry?.actor_email === "system:scheduler") return "Sistema RUBI · Agendador";
  if (typeof entry?.actor_email === "string" && entry.actor_email.includes("@")) {
    const [local, domain] = entry.actor_email.split("@");
    return `${local.slice(0, 1)}•••@${domain}`;
  }
  if (typeof entry?.actor_user_id === "string") return "Ator autenticado";
  return "Ator não identificado";
}

export function summarizeAdminAuditValue(value: unknown): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) return "—";
  const record = value as Record<string, unknown>;
  const parts = SAFE_FIELDS.filter((key) => record[key] !== undefined && record[key] !== null)
    .slice(0, 4)
    .map((key) => `${key}: ${String(record[key]).slice(0, 48)}`);
  return parts.length ? parts.join(" · ") : "Detalhes protegidos";
}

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
          : (query.data ?? []).map((entry: any) => <div key={entry.id} className="rounded-xl border border-glass-border p-3">
              <div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><p className="text-sm font-bold">{entry.action_type}</p><p className="text-xs text-muted-foreground">{entry.entity_type} · {maskAdminAuditActor(entry)}</p></div><time className="text-xs tabular-nums text-muted-foreground">{new Date(entry.created_at).toLocaleString("pt-BR")}</time></div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2"><div className="rounded-lg bg-muted/40 p-2"><p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Antes</p><p className="mt-1 break-words text-xs">{summarizeAdminAuditValue(entry.previous_value)}</p></div><div className="rounded-lg bg-primary/[0.04] p-2"><p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Depois</p><p className="mt-1 break-words text-xs">{summarizeAdminAuditValue(entry.new_value)}</p></div></div>
            </div>)}
      </CardContent>
    </Card>
  );
}
