import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BookText, CheckCircle2, Pencil, Plus, RefreshCw, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { getAdminAuditLog } from "@/lib/admin-settings.functions";
import { deleteAdminSearchSynonym, getAdminSearchSynonyms, saveAdminSearchSynonym } from "@/lib/admin-search-synonyms.functions";

export const Route = createFileRoute("/admin/search-synonyms")({ component: AdminSearchSynonymsPage });

type SynonymRow = { id: string; term: string; synonym: string; is_active: boolean; created_at: string; updated_at: string };

function AdminSearchSynonymsPage() {
  const cache = useQueryClient();
  const load = useServerFn(getAdminSearchSynonyms);
  const save = useServerFn(saveAdminSearchSynonym);
  const remove = useServerFn(deleteAdminSearchSynonym);
  const audit = useServerFn(getAdminAuditLog);
  const query = useQuery({ queryKey: ["admin-search-synonyms"], queryFn: () => load(), retry: false });
  const auditQuery = useQuery({ queryKey: ["admin-search-synonyms-audit"], queryFn: () => audit({ data: { page: 0, pageSize: 12, entityType: "search_synonyms" } }), retry: false });
  const [term, setTerm] = useState("");
  const [synonym, setSynonym] = useState("");
  const [active, setActive] = useState(true);
  const [editing, setEditing] = useState<SynonymRow | null>(null);
  const [filter, setFilter] = useState("");
  const rows = (query.data ?? []) as SynonymRow[];
  const visible = useMemo(() => rows.filter((row) => !filter.trim() || `${row.term} ${row.synonym}`.toLocaleLowerCase("pt-BR").includes(filter.trim().toLocaleLowerCase("pt-BR"))), [rows, filter]);
  const mutation = useMutation({
    mutationFn: () => save({ data: { id: editing?.id, term: term.trim(), synonym: synonym.trim(), isActive: active, expectedUpdatedAt: editing?.updated_at } }),
    onSuccess: () => { toast.success(editing ? "Sinônimo atualizado e auditado." : "Sinônimo criado e auditado."); reset(); void cache.invalidateQueries({ queryKey: ["admin-search-synonyms"] }); void cache.invalidateQueries({ queryKey: ["admin-search-synonyms-audit"] }); void cache.invalidateQueries({ queryKey: ["public-search-synonyms"] }); },
    onError: (error: Error) => toast.error(error.message),
  });
  const deleteMutation = useMutation({
    mutationFn: (row: SynonymRow) => remove({ data: { id: row.id, expectedUpdatedAt: row.updated_at } }),
    onSuccess: () => { toast.success("Sinônimo removido e auditado."); void cache.invalidateQueries({ queryKey: ["admin-search-synonyms"] }); void cache.invalidateQueries({ queryKey: ["admin-search-synonyms-audit"] }); void cache.invalidateQueries({ queryKey: ["public-search-synonyms"] }); },
    onError: (error: Error) => toast.error(error.message),
  });
  function reset() { setTerm(""); setSynonym(""); setActive(true); setEditing(null); }
  function startEdit(row: SynonymRow) { setEditing(row); setTerm(row.term); setSynonym(row.synonym); setActive(row.is_active); }
  const duplicate = rows.some((row) => row.id !== editing?.id && row.term.trim().toLocaleLowerCase("pt-BR") === term.trim().toLocaleLowerCase("pt-BR") && row.synonym.trim().toLocaleLowerCase("pt-BR") === synonym.trim().toLocaleLowerCase("pt-BR"));
  const valid = term.trim().length >= 2 && synonym.trim().length >= 2 && term.trim().toLocaleLowerCase("pt-BR") !== synonym.trim().toLocaleLowerCase("pt-BR") && !duplicate;

  return (
    <main className="min-h-full bg-gradient-to-b from-primary/[0.04] via-background to-background">
      <div className="mx-auto max-w-7xl space-y-7 p-4 lg:p-8">
        <header className="relative overflow-hidden rounded-[2rem] border bg-card/90 p-6 shadow-sm backdrop-blur md:p-8">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative flex flex-wrap items-end justify-between gap-5">
            <div>
              <div className="flex flex-wrap gap-2"><Badge className="gap-2"><BookText className="h-3 w-3" /> Busca e descoberta</Badge><Badge variant="outline">Owner Only</Badge><Badge variant="outline">Auditoria ativa</Badge></div>
              <h1 className="mt-4 text-3xl font-black tracking-tight md:text-5xl">Termos e sinônimos</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">Organize equivalências de busca para Marketplace e RUBI Store. O mecanismo lexical e o ranking atual são preservados; apenas os termos ativos ampliam a consulta.</p>
            </div>
            <Button variant="outline" className="gap-2 rounded-xl" onClick={() => { void query.refetch(); void auditQuery.refetch(); }} disabled={query.isFetching || auditQuery.isFetching}><RefreshCw className="h-4 w-4" /> Atualizar</Button>
          </div>
        </header>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,0.75fr)]">
          <Card className="rounded-3xl border-primary/15 bg-card/90 shadow-sm">
            <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Plus className="h-5 w-5 text-primary" />{editing ? "Editar equivalência" : "Nova equivalência"}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <label className="block space-y-1.5 text-sm font-semibold">Termo principal<Input value={term} onChange={(event) => setTerm(event.target.value)} maxLength={120} placeholder="Ex.: smartphone" /></label>
              <label className="block space-y-1.5 text-sm font-semibold">Sinônimo<Input value={synonym} onChange={(event) => setSynonym(event.target.value)} maxLength={120} placeholder="Ex.: celular" /></label>
              <div className="flex items-center justify-between rounded-2xl border p-3"><div><p className="text-sm font-semibold">Ativo na busca</p><p className="text-xs text-muted-foreground">Somente pares ativos ampliam os resultados.</p></div><Switch checked={active} onCheckedChange={setActive} /></div>
              {duplicate && <p className="text-sm text-destructive">Esta equivalência já existe.</p>}
              <div className="flex flex-wrap gap-2">
                <Button className="rounded-xl" disabled={!valid || mutation.isPending} onClick={() => mutation.mutate()}><CheckCircle2 className="mr-2 h-4 w-4" />{mutation.isPending ? "Salvando..." : editing ? "Salvar alterações" : "Adicionar sinônimo"}</Button>
                {editing && <Button variant="outline" className="rounded-xl" onClick={reset}><X className="mr-2 h-4 w-4" />Cancelar</Button>}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-glass-border bg-card/85">
            <CardHeader><CardTitle className="text-lg">Resumo da configuração</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-primary/[0.06] p-4"><p className="text-2xl font-black tabular-nums">{rows.length}</p><p className="text-xs text-muted-foreground">Pares cadastrados</p></div>
              <div className="rounded-2xl bg-primary/[0.06] p-4"><p className="text-2xl font-black tabular-nums">{rows.filter((row) => row.is_active).length}</p><p className="text-xs text-muted-foreground">Ativos na busca</p></div>
              <p className="col-span-2 text-xs leading-5 text-muted-foreground">Esses números refletem os registros retornados, não vendas, cliques ou conversões.</p>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-3xl border-glass-border bg-card/90">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><CardTitle className="text-lg">Equivalências cadastradas</CardTitle><p className="mt-1 text-sm text-muted-foreground">Termo principal e sinônimo formam uma relação bidirecional na busca.</p></div><div className="relative w-full sm:max-w-xs"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Filtrar equivalências" className="pl-9" /></div></CardHeader>
          <CardContent className="space-y-3">
            {query.isLoading ? <p role="status" className="py-8 text-center text-sm text-muted-foreground">Carregando equivalências...</p> : query.isError ? <p role="alert" className="py-8 text-center text-sm text-destructive">Não foi possível carregar a configuração.</p> : visible.length === 0 ? <div className="py-10 text-center"><BookText className="mx-auto h-7 w-7 text-muted-foreground" /><p className="mt-2 font-semibold">Nenhuma equivalência encontrada</p><p className="mt-1 text-sm text-muted-foreground">Adicione o primeiro par para ampliar a busca.</p></div> : visible.map((row) => <div key={row.id} className="flex flex-col gap-3 rounded-2xl border border-glass-border p-4 sm:flex-row sm:items-center"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="font-bold">{row.term}</span><span className="text-muted-foreground">↔</span><span>{row.synonym}</span><Badge variant={row.is_active ? "default" : "secondary"}>{row.is_active ? "Ativo" : "Inativo"}</Badge></div><p className="mt-1 text-xs text-muted-foreground">Atualizado {new Date(row.updated_at).toLocaleString("pt-BR")}</p></div><div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => startEdit(row)}><Pencil className="mr-2 h-4 w-4" />Editar</Button><Button variant="ghost" size="sm" aria-label={`Excluir ${row.term} e ${row.synonym}`} disabled={deleteMutation.isPending} onClick={() => window.confirm("Excluir esta equivalência da busca?") && deleteMutation.mutate(row)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></div>)}
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-glass-border bg-card/90">
          <CardHeader><CardTitle className="text-lg">Histórico de alterações</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {auditQuery.isLoading ? <p className="text-sm text-muted-foreground">Carregando histórico...</p> : auditQuery.isError ? <p className="text-sm text-destructive">Não foi possível carregar o histórico.</p> : (auditQuery.data?.rows ?? []).length === 0 ? <p className="text-sm text-muted-foreground">Ainda não há alterações registradas.</p> : (auditQuery.data?.rows ?? []).map((entry: any) => <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3"><div><p className="text-sm font-semibold">{entry.action_type}</p><p className="text-xs text-muted-foreground">{entry.actor_email || entry.actor_user_id || "Ator não identificado"}</p></div><time className="text-xs text-muted-foreground">{new Date(entry.created_at).toLocaleString("pt-BR")}</time></div>)}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
