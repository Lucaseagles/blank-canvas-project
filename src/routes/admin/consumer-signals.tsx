import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Activity, EyeOff, Heart, History, Search, ShieldCheck, RefreshCw, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminConsumerSignalAggregates } from "@/lib/admin-consumer-signals.functions";

export const Route = createFileRoute("/admin/consumer-signals")({ component: AdminConsumerSignalsPage });

const number = (value: unknown) => Number(value ?? 0).toLocaleString("pt-BR");
function Metric({ icon: Icon, label, total, recent, note }: { icon: any; label: string; total: number; recent?: number; note: string }) {
  return <Card className="rounded-3xl border-glass-border bg-card/90 shadow-sm"><CardContent className="p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{label}</p><p className="mt-3 text-3xl font-black tabular-nums">{number(total)}</p>{recent !== undefined && <p className="mt-1 text-xs text-muted-foreground">{number(recent)} nos últimos 30 dias</p>}</div><span className="rounded-2xl bg-primary/10 p-3 text-primary"><Icon className="h-5 w-5"/></span></div><p className="mt-4 text-xs leading-5 text-muted-foreground">{note}</p></CardContent></Card>;
}

function AdminConsumerSignalsPage() {
  const cache = useQueryClient();
  const load = useServerFn(getAdminConsumerSignalAggregates);
  const query = useQuery({ queryKey: ["admin-consumer-signal-aggregates"], queryFn: () => load(), retry: false });
  const data = query.data;
  return (
    <main className="min-h-full bg-gradient-to-b from-primary/[0.05] via-background to-background">
      <div className="mx-auto max-w-7xl space-y-7 p-4 lg:p-8">
        <header className="relative overflow-hidden rounded-[2rem] border bg-card/90 p-6 shadow-sm backdrop-blur md:p-8">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl"/>
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div><div className="flex flex-wrap gap-2"><Badge className="gap-2"><ShieldCheck className="h-3 w-3"/> Pilar 06 · Privacidade</Badge><Badge variant="outline">Owner Only</Badge><Badge variant="outline">Somente agregados</Badge></div><h1 className="mt-4 text-3xl font-black tracking-tight md:text-5xl">Favoritos e histórico</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">Indicadores operacionais agregados para acompanhar a saúde das funções de favoritos, navegação e busca sem abrir o histórico individual de consumidores.</p></div>
            <Button variant="outline" className="gap-2 rounded-xl" onClick={()=>{void query.refetch();void cache.invalidateQueries({queryKey:["admin-consumer-signal-aggregates"]});}} disabled={query.isFetching}><RefreshCw className="h-4 w-4"/>Atualizar</Button>
          </div>
        </header>
        <section className="rounded-2xl border border-primary/20 bg-primary/[0.04] p-4"><div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary"/><div><p className="text-sm font-bold">Privacidade preservada</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Este painel não exibe IDs de usuários, produtos vistos, termos digitados, sequências de navegação ou registros individuais. A consulta retorna apenas contagens agregadas e usuários ativos distintos em janela de 30 dias.</p></div></div></section>
        {query.isLoading ? <div role="status" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[1,2,3,4,5,6].map((item)=><div key={item} className="h-40 animate-pulse rounded-3xl border bg-muted/40"/>)}</div> : query.isError ? <Card className="border-destructive/30"><CardContent className="p-6 text-sm text-destructive">Não foi possível carregar os indicadores agregados. Tente novamente.</CardContent></Card> : data && <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Metric icon={Heart} label="Favoritos" total={data.favorites_total} recent={data.favorites_30d} note="Registros de favoritos, sem identificação de quem favoritou ou qual produto."/>
          <Metric icon={History} label="Histórico de navegação" total={data.history_total} recent={data.history_30d} note="Eventos de visualização agregados; nenhum percurso individual é exibido."/>
          <Metric icon={Search} label="Buscas realizadas" total={data.searches_total} recent={data.searches_30d} note="Quantidade de pesquisas; os textos digitados não são consultados nem retornados."/>
          <Metric icon={EyeOff} label="Itens ocultados do histórico" total={data.hidden_recent_total} note="Contagem de preferências para ocultar itens da lista de recentes."/>
          <Metric icon={Users} label="Perfis com interesses" total={data.interest_profiles_total} note="Contagem distinta de perfis com ao menos um interesse salvo, sem expor categorias ou usuários."/>
          <Metric icon={Activity} label="Consumidores ativos · 30 dias" total={data.active_users_30d} note="Usuários distintos com ao menos um sinal de favorito, histórico, busca ou interesse no período."/>
        </section>}
        {data?.snapshot_at && <p className="text-xs text-muted-foreground">Atualizado em {new Date(data.snapshot_at).toLocaleString("pt-BR")}. Os totais são contagens de registros, não vendas nem conversões.</p>}
      </div>
    </main>
  );
}
