import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Eye, GripVertical, LayoutList, RefreshCw, Save, Smartphone, Monitor } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { getAdminAuditLog } from "@/lib/admin-settings.functions";
import { getAdminConsumerNavigation, updateAdminConsumerNavigation } from "@/lib/admin-consumer-navigation.functions";

export const Route = createFileRoute("/admin/navigation")({ component: AdminNavigationPage });

type NavigationRow = { id: string; item_key: string; label: string; href: string; icon_key: string; is_enabled: boolean; display_order: number; show_in_quick_actions: boolean; updated_at: string };
type Draft = Omit<NavigationRow, "id" | "item_key" | "href" | "updated_at">;
const ICON_OPTIONS = ["shopping-bag","store","search","grid","heart","play","bell","history","tag","user"];

function AdminNavigationPage() {
  const cache = useQueryClient();
  const load = useServerFn(getAdminConsumerNavigation);
  const save = useServerFn(updateAdminConsumerNavigation);
  const audit = useServerFn(getAdminAuditLog);
  const query = useQuery({ queryKey: ["admin-consumer-navigation"], queryFn: () => load(), retry: false });
  const auditQuery = useQuery({ queryKey: ["admin-consumer-navigation-audit"], queryFn: () => audit({ data: { page: 0, pageSize: 10, entityType: "consumer_navigation" } }), retry: false });
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const rows = (query.data ?? []) as NavigationRow[];
  const ordered = useMemo(() => [...rows].sort((a,b) => (drafts[a.item_key]?.display_order ?? a.display_order) - (drafts[b.item_key]?.display_order ?? b.display_order)), [rows,drafts]);
  const mutation = useMutation({
    mutationFn: (row: NavigationRow) => {
      const draft = drafts[row.item_key] ?? row;
      return save({ data: { itemKey: row.item_key, label: draft.label, iconKey: draft.icon_key as any, isEnabled: draft.is_enabled, displayOrder: draft.display_order, showInQuickActions: draft.show_in_quick_actions, expectedUpdatedAt: row.updated_at } });
    },
    onSuccess: () => { toast.success("Navegação atualizada e auditada."); setDrafts({}); void cache.invalidateQueries({ queryKey: ["admin-consumer-navigation"] }); void cache.invalidateQueries({ queryKey: ["public-consumer-navigation"] }); void cache.invalidateQueries({ queryKey: ["admin-consumer-navigation-audit"] }); },
    onError: (error: Error) => toast.error(error.message),
  });
  const updateDraft = (row: NavigationRow, patch: Partial<Draft>) => setDrafts((current) => ({ ...current, [row.item_key]: { label: row.label, icon_key: row.icon_key, is_enabled: row.is_enabled, display_order: row.display_order, show_in_quick_actions: row.show_in_quick_actions, ...current[row.item_key], ...patch } }));
  const move = (row: NavigationRow, direction: -1 | 1) => {
    const index = ordered.findIndex((item) => item.item_key === row.item_key);
    const other = ordered[index + direction];
    if (!other) return;
    const a = drafts[row.item_key]?.display_order ?? row.display_order;
    const b = drafts[other.item_key]?.display_order ?? other.display_order;
    updateDraft(row, { display_order: b });
    updateDraft(other, { display_order: a });
  };
  const preview = ordered.filter((row) => (drafts[row.item_key]?.is_enabled ?? row.is_enabled)).map((row) => ({ ...row, ...(drafts[row.item_key] ?? {}) }));

  return (
    <main className="min-h-full bg-gradient-to-b from-primary/[0.04] via-background to-background">
      <div className="mx-auto max-w-7xl space-y-7 p-4 lg:p-8">
        <header className="relative overflow-hidden rounded-[2rem] border bg-card/90 p-6 shadow-sm backdrop-blur md:p-8">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative flex flex-wrap items-end justify-between gap-5">
            <div><div className="flex flex-wrap gap-2"><Badge className="gap-2"><LayoutList className="h-3 w-3" /> Navegação do consumidor</Badge><Badge variant="outline">Owner Only</Badge><Badge variant="outline">Auditoria ativa</Badge></div><h1 className="mt-4 text-3xl font-black tracking-tight md:text-5xl">Menus e atalhos</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">Organize o menu da conta e os atalhos rápidos do cabeçalho. Os destinos permanecem em uma lista segura de rotas internas; só rótulo, ícone, ordem e visibilidade são editáveis.</p></div>
            <Button variant="outline" className="gap-2 rounded-xl" onClick={() => { void query.refetch(); void auditQuery.refetch(); }} disabled={query.isFetching || auditQuery.isFetching}><RefreshCw className="h-4 w-4" />Atualizar</Button>
          </div>
        </header>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
          <Card className="rounded-3xl border-glass-border bg-card/90">
            <CardHeader><CardTitle className="text-lg">Itens do menu</CardTitle><p className="text-sm text-muted-foreground">Use as setas para alterar a ordem. Salve cada item para registrar a alteração.</p></CardHeader>
            <CardContent className="space-y-3">
              {query.isLoading ? <p role="status" className="py-8 text-center text-sm text-muted-foreground">Carregando navegação...</p> : query.isError ? <p role="alert" className="py-8 text-center text-sm text-destructive">Não foi possível carregar a navegação.</p> : ordered.map((row,index) => {
                const draft = drafts[row.item_key] ?? row;
                const dirty = Boolean(drafts[row.item_key]);
                return <div key={row.item_key} className="rounded-2xl border border-glass-border p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <div className="min-w-0 flex-1"><p className="font-bold">{row.label}</p><p className="font-mono text-xs text-muted-foreground">{row.href}</p></div>
                    <Badge variant={draft.is_enabled ? "default" : "secondary"}>{draft.is_enabled ? "Visível" : "Oculto"}</Badge>
                    <div className="flex gap-1"><Button variant="ghost" size="icon" aria-label={`Mover ${row.label} para cima`} disabled={index===0} onClick={()=>move(row,-1)}><ArrowUp className="h-4 w-4"/></Button><Button variant="ghost" size="icon" aria-label={`Mover ${row.label} para baixo`} disabled={index===ordered.length-1} onClick={()=>move(row,1)}><ArrowDown className="h-4 w-4"/></Button></div>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <label className="space-y-1 text-xs font-bold">Rótulo<Input value={draft.label} maxLength={40} onChange={(event)=>updateDraft(row,{label:event.target.value})}/></label>
                    <label className="space-y-1 text-xs font-bold">Ícone<Select value={draft.icon_key} onValueChange={(value)=>updateDraft(row,{icon_key:value})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>{ICON_OPTIONS.map((value)=><SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></label>
                    <div className="flex items-center justify-between rounded-xl border p-3"><span className="text-xs font-bold">Exibir no menu</span><Switch checked={draft.is_enabled} onCheckedChange={(value)=>updateDraft(row,{is_enabled:value})}/></div>
                    <div className="flex items-center justify-between rounded-xl border p-3"><span className="text-xs font-bold">Atalho do cabeçalho</span><Switch checked={draft.show_in_quick_actions} onCheckedChange={(value)=>updateDraft(row,{show_in_quick_actions:value})}/></div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-muted-foreground">Ordem {draft.display_order} · atualizado {new Date(row.updated_at).toLocaleString("pt-BR")}</span><Button size="sm" disabled={!dirty || mutation.isPending || draft.label.trim().length<2} onClick={()=>mutation.mutate(row)}><Save className="mr-2 h-4 w-4"/>Salvar item</Button></div>
                </div>;
              })}
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card className="rounded-3xl border-primary/15 bg-card/90">
              <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Eye className="h-5 w-5 text-primary"/>Prévia do menu</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div><div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground"><Smartphone className="h-4 w-4"/>Menu móvel / conta</div><div className="space-y-2">{preview.map((row)=><div key={row.item_key} className="flex items-center gap-3 rounded-xl border p-3 text-sm font-semibold"><span className="h-2 w-2 rounded-full bg-primary"/>{row.label}</div>)}</div></div>
                <div><div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground"><Monitor className="h-4 w-4"/>Atalhos rápidos</div><div className="flex flex-wrap gap-2">{preview.filter((row)=>row.show_in_quick_actions).map((row)=><Badge key={row.item_key} variant="outline">{row.label}</Badge>)}</div></div>
              </CardContent>
            </Card>
            <Card className="rounded-3xl border-glass-border bg-card/90">
              <CardHeader><CardTitle className="text-lg">Histórico de alterações</CardTitle></CardHeader>
              <CardContent className="space-y-2">{auditQuery.isLoading?<p className="text-sm text-muted-foreground">Carregando histórico...</p>:auditQuery.isError?<p className="text-sm text-destructive">Não foi possível carregar o histórico.</p>:(auditQuery.data?.rows??[]).length===0?<p className="text-sm text-muted-foreground">Ainda não há alterações registradas.</p>:(auditQuery.data?.rows??[]).map((entry:any)=><div key={entry.id} className="rounded-xl border p-3"><p className="text-sm font-semibold">{entry.action_type}</p><p className="text-xs text-muted-foreground">{new Date(entry.created_at).toLocaleString("pt-BR")}</p></div>)}</CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
