import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, BarChart3, BrainCircuit, CheckCircle2, ChevronRight, Clapperboard, Eye, LayoutGrid, RefreshCw, Settings2, ShieldCheck, ShoppingBag, Sparkles, Store, Target } from "lucide-react";
import { getAdminIntelligenceData } from "@/lib/admin_intel.functions";
import { CommandCenterPulse } from "@/components/admin/CommandCenterPulse";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/admin/consumer-control-center")({ component: ConsumerControlCenter });

const modules = [
  { title: "Homologação do consumidor", description: "Cenários demonstrativos isolados para revisar a jornada.", to: "/admin/consumer-homologation", icon: Eye, group: "Qualidade" },
  { title: "Catálogo Marketplace", description: "Produtos, publicação e conteúdo que alimentam descoberta.", to: "/admin/products", icon: ShoppingBag, group: "Conteúdo" },
  { title: "Vídeos", description: "Conteúdo audiovisual e vínculos de produto.", to: "/admin/videos", icon: Clapperboard, group: "Conteúdo" },
  { title: "Categorias", description: "Taxonomia, imagens, ícones e ordem de exibição.", to: "/admin/categories", icon: LayoutGrid, group: "Conteúdo" },
  { title: "Coleções inteligentes", description: "Candidatos e sinais de merchandising para revisão.", to: "/admin/collections", icon: Sparkles, group: "Inteligência" },
  { title: "Banners", description: "Criativos, posicionamento e janelas de publicação.", to: "/admin/banner-preview", icon: Store, group: "Experiência" },
  { title: "RUBI Store e Stories", description: "Seções da loja própria e conteúdo editorial aprovado.", to: "/admin/hub-catalog", icon: Store, group: "Experiência" },
  { title: "Direção visual sazonal", description: "Mapa de superfícies e evolução da campanha global.", to: "/admin/seasonal-visual", icon: Settings2, group: "Experiência" },
  { title: "Controle algorítmico", description: "Pesos e mix de personalização já existentes.", to: "/admin/algorithm-control", icon: BrainCircuit, group: "Inteligência" },
  { title: "Engagement Intelligence", description: "Segmentação, gamificação e sinais de personalização.", to: "/admin/engagement-intelligence", icon: Activity, group: "Inteligência" },
  { title: "Recomendações", description: "Gestão do mecanismo de recomendação existente.", to: "/admin/recommendations", icon: Target, group: "Inteligência" },
  { title: "Analytics", description: "Indicadores observados e funis disponíveis.", to: "/admin/analytics", icon: BarChart3, group: "Inteligência" },
  { title: "Campanhas", description: "Campanhas e métricas disponíveis no contrato atual.", to: "/admin/campaigns", icon: Sparkles, group: "Experiência" },
  { title: "Configurações e auditoria", description: "Parâmetros permitidos e histórico auditado.", to: "/admin/settings", icon: ShieldCheck, group: "Governança" },
] as const;

function ConsumerControlCenter() {
  const [days, setDays] = useState("7");
  const getData = useServerFn(getAdminIntelligenceData);
  const query = useQuery({ queryKey: ["consumer-control-center", days], queryFn: () => getData({ data: { days: Number(days) } }) });
  const data = query.data;
  const insights = data ? [
    ...(data.kpis.clicks.period < data.kpis.clicks.prevPeriod ? [{
      tone: "warning" as const, title: "Cliques externos abaixo do período anterior",
      detail: `Foram ${data.kpis.clicks.period.toLocaleString("pt-BR")} cliques no período atual contra ${data.kpis.clicks.prevPeriod.toLocaleString("pt-BR")} no período anterior. Revise criativos, posicionamento e aderência do conteúdo antes de alterar o algoritmo.`,
      evidence: "Comparação observada de eventos OUTBOUND_CLICK",
    }] : []),
    ...(data.kpis.products.total > data.kpis.products.published ? [{
      tone: "warning" as const, title: "Há produtos fora do estado publicado",
      detail: `${(data.kpis.products.total - data.kpis.products.published).toLocaleString("pt-BR")} de ${data.kpis.products.total.toLocaleString("pt-BR")} produtos não estão marcados como publicados. Revise elegibilidade e qualidade antes de incluí-los em vitrines.`,
      evidence: "Contagem de products versus status published",
    }] : []),
    ...(data.kpis.videos.published === 0 ? [{
      tone: "info" as const, title: "Nenhum vídeo publicado foi retornado",
      detail: "A amostra atual não encontrou vídeos publicados. Verifique se o conteúdo audiovisual do consumidor está abastecido e aprovado.",
      evidence: "Contagem de vídeos com status published",
    }] : []),
    ...(data.kpis.productViews === 0 ? [{
      tone: "info" as const, title: "Não há visualizações de produto para calcular a proporção",
      detail: "Nenhuma visualização de produto foi registrada na janela selecionada. A proporção não é calculável; isso não representa, por si só, uma falha de conversão.",
      evidence: "PRODUCT_VIEW = 0; denominador insuficiente",
    }] : []),
    ...(data.kpis.productViews > 0 && data.kpis.clicks.period === 0 ? [{
      tone: "info" as const, title: "Há visualizações, mas nenhum clique externo registrado",
      detail: `${data.kpis.productViews.toLocaleString("pt-BR")} visualizações de produto foram registradas sem cliques externos na janela. Revise os CTAs, a disponibilidade dos links e a instrumentação antes de concluir que há um problema comercial.`,
      evidence: "PRODUCT_VIEW > 0 e OUTBOUND_CLICK = 0",
    }] : []),
  ] : [];

  return <main className="min-h-full bg-gradient-to-b from-primary/[0.035] via-background to-background">
    <div className="mx-auto max-w-7xl space-y-7 p-4 sm:p-6 lg:p-8">
      <header className="relative overflow-hidden rounded-[2rem] border bg-card p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-4xl">
            <div className="flex flex-wrap gap-2"><Badge className="gap-1.5"><BrainCircuit className="h-3 w-3" /> Shadow Master</Badge><Badge variant="outline">Escopo: consumidor final</Badge><Badge variant="outline">Leitura e diagnóstico</Badge></div>
            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">Central de gestão do consumidor</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">Um ponto de controle para auditar a experiência pública, chegar aos editores oficiais e acompanhar os sinais dos algoritmos existentes. Não duplica módulos nem executa alterações automaticamente.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={days} onValueChange={setDays}><SelectTrigger className="w-36 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="7">Últimos 7 dias</SelectItem><SelectItem value="30">Últimos 30 dias</SelectItem><SelectItem value="90">Últimos 90 dias</SelectItem></SelectContent></Select>
            <Button variant="outline" className="rounded-xl" onClick={() => void query.refetch()} disabled={query.isFetching}><RefreshCw className={query.isFetching ? "mr-2 h-4 w-4 animate-spin" : "mr-2 h-4 w-4"} />Atualizar</Button>
          </div>
        </div>
      </header>

      {query.isError && <Card role="alert" className="rounded-2xl border-destructive/30"><CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-destructive">Não foi possível consultar os indicadores: {query.error.message}</p><Button type="button" variant="outline" className="rounded-xl" onClick={() => void query.refetch()} disabled={query.isFetching}><RefreshCw className={query.isFetching ? "mr-2 h-4 w-4 animate-spin" : "mr-2 h-4 w-4"} />Tentar novamente</Button></CardContent></Card>}
      {query.isLoading ? <Card className="rounded-2xl"><CardContent aria-live="polite" aria-busy="true" className="p-8 text-sm text-muted-foreground">Consultando fontes administrativas autorizadas…</CardContent></Card> : data && <>
        <section className="grid gap-3 grid-cols-2 xl:grid-cols-4">
          <Metric label="Consumidores cadastrados" value={data.kpis.users.total} note={`${data.kpis.users.new} novos na janela`} />
          <Metric label="Produtos Marketplace" value={data.kpis.products.total} note={`${data.kpis.products.published} publicados`} />
          <Metric label="Vídeos publicados" value={data.kpis.videos.published} note="Fonte atual de vídeos" />
          <Metric label="Cliques externos" value={data.kpis.clicks.period} note={`Anterior: ${data.kpis.clicks.prevPeriod}`} trend={data.kpis.clicks.period >= data.kpis.clicks.prevPeriod ? "up" : "down"} />
        </section>

        <section className="space-y-3">
          <div><p className="text-xs font-black uppercase tracking-[.18em] text-primary">Assistente operacional explicável</p><h2 className="mt-1 text-2xl font-black">O que os sinais sugerem revisar</h2><p className="mt-1 text-sm text-muted-foreground">Regras determinísticas sobre dados consultados. Não é uma resposta de IA generativa nem uma previsão de vendas.</p></div>
          {insights.length === 0 ? <Card className="rounded-2xl"><CardContent className="flex items-center gap-3 p-5"><CheckCircle2 className="h-5 w-5 text-primary" /><div><p className="font-bold">Nenhum alerta derivado destas regras</p><p className="text-sm text-muted-foreground">Isso não equivale a uma auditoria completa nem garante que todas as superfícies estejam perfeitas.</p></div></CardContent></Card> : <div className="grid gap-3 lg:grid-cols-2">{insights.map((item) => <Card key={item.title} className="rounded-2xl"><CardContent className="p-5"><div className="flex items-start gap-3">{item.tone === "warning" ? <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" /> : <Activity className="mt-0.5 h-5 w-5 shrink-0 text-primary" />}<div><h3 className="font-bold">{item.title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.detail}</p><p className="mt-3 text-[11px] font-semibold text-primary">Evidência: {item.evidence}</p></div></div></CardContent></Card>)}</div>}
        </section>
      </>}

      <section className="space-y-3"><div><p className="text-xs font-black uppercase tracking-[.18em] text-primary">Sinais e experimentos</p><h2 className="mt-1 text-2xl font-black">Command Center existente</h2><p className="mt-1 text-sm text-muted-foreground">Reutiliza a leitura operacional atual de feature flags, recomendações, pop-ups, promoções e experimentos.</p></div><CommandCenterPulse /></section>

      <section className="space-y-3">
        <div><p className="text-xs font-black uppercase tracking-[.18em] text-primary">Administração por superfície</p><h2 className="mt-1 text-2xl font-black">Módulos oficiais do consumidor</h2><p className="mt-1 text-sm text-muted-foreground">Cada atalho abre o editor ou painel que já é responsável pela respectiva fonte de verdade.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{modules.map(({title,description,to,icon:Icon,group}) => <Card key={title} className="rounded-2xl transition-colors hover:border-primary/40"><CardContent className="p-4"><div className="flex items-start justify-between gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></div><Badge variant="outline">{group}</Badge></div><h3 className="mt-4 font-bold">{title}</h3><p className="mt-1 min-h-10 text-sm leading-5 text-muted-foreground">{description}</p><Link to={to as any} className="mt-4 inline-flex items-center gap-1 text-xs font-black text-primary hover:underline">Abrir módulo <ChevronRight className="h-3.5 w-3.5" /></Link></CardContent></Card>)}</div>
      </section>

      <Card className="rounded-2xl border-dashed"><CardContent className="flex gap-3 p-5"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" /><div><h3 className="font-bold">Governança das recomendações</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">Cada alerta mostra sua evidência e é apenas uma sugestão de revisão. Nenhuma alteração é aplicada automaticamente. Cliques, visualizações, favoritos, redirecionamentos e recomendações não comprovam compra, pagamento ou receita. A inteligência não cruza os catálogos Marketplace e RUBI Store como se fossem uma única fonte.</p></div></CardContent></Card>
    </div>
  </main>;
}

function Metric({label,value,note,trend}:{label:string;value:number;note:string;trend?:"up"|"down"}) {
  return <Card className="rounded-2xl"><CardContent className="p-4 sm:p-5"><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-black tabular-nums sm:text-3xl">{value.toLocaleString("pt-BR")}</p><div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">{trend === "up" ? <ArrowUpRight className="h-3 w-3" /> : trend === "down" ? <ArrowDownRight className="h-3 w-3" /> : null}{note}</div></CardContent></Card>;
}
