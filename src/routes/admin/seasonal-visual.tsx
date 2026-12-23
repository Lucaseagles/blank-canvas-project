import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarDays, CheckCircle2, Eye, ImageIcon, LayoutGrid, Palette, PanelsTopLeft, ShieldCheck, Smartphone, Sparkles, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/admin/seasonal-visual")({ component: SeasonalVisualAdminPage });

const surfaces = [
  { name: "Início", detail: "Hero, banners, categorias, ofertas e módulos editoriais.", route: "/", scope: "Home" },
  { name: "Feed", detail: "Descoberta personalizada, prateleiras, cards e conteúdo.", route: "/feed", scope: "Descoberta" },
  { name: "Vídeos", detail: "Player, controles, produtos vinculados e trilhos.", route: "/videos", scope: "Video Commerce" },
  { name: "Categorias", detail: "Tiles, imagens, ícones, filtros e estados.", route: "/categories", scope: "Navegação" },
  { name: "Ofertas do dia", detail: "Seleção de ofertas, descontos e grade de produtos.", route: "/deals", scope: "Descoberta" },
  { name: "Ofertas", detail: "Vitrine de ofertas e produtos em destaque.", route: "/offers", scope: "Descoberta" },
  { name: "Em alta", detail: "Produtos ordenados por sinais de interesse; a campanha não altera o ranking.", route: "/trending", scope: "Descoberta" },
  { name: "Busca", detail: "Campo, sugestões, filtros, resultados e estados vazios.", route: "/search", scope: "Descoberta" },
  { name: "Favoritos", detail: "Produtos e conteúdos salvos pelo consumidor.", route: "/favorites", scope: "Relacionamento" },
  { name: "Histórico", detail: "Produtos e conteúdos visualizados, com controles de privacidade.", route: "/history", scope: "Relacionamento" },
  { name: "Alertas", detail: "Acompanhamento de preço, avisos e estados de notificação.", route: "/alerts", scope: "Relacionamento" },
  { name: "Perfil", detail: "Dados, preferências, atividade e módulos pessoais.", route: "/profile", scope: "Relacionamento" },
  { name: "Catálogo Marketplace", detail: "Listagem e filtros do catálogo Marketplace; fonte products.", route: "/products", scope: "Marketplace" },
  { name: "Detalhe Marketplace", detail: "Ficha dinâmica do produto Marketplace; fonte products.", route: "/product/$slug", scope: "Marketplace" },
  { name: "RUBI Store", detail: "Catálogo oficial, coleções, Stories e prateleiras.", route: "/hub-shop", scope: "Loja própria" },
  { name: "Ficha RUBI Store", detail: "Detalhe dinâmico, vídeos, sugestões e pré-checkout; fonte hub_products.", route: "/hub-product/$productId", scope: "Loja própria" },
  { name: "Pré-checkout de indicação", detail: "Jornada de indicação antes do redirecionamento ao checkout externo.", route: "/r/$code", scope: "Comercial" },
  { name: "Suporte global", detail: "SupportFloatingBubble montada na casca global; não é uma rota independente.", route: null, scope: "Confiança" },
] as const;

const controls = [
  { title: "Banners", detail: "Criar, editar, agendar, segmentar e pré-visualizar banners.", to: "/admin/banner-preview", label: "Abrir Banner Studio", icon: ImageIcon },
  { title: "Categorias", detail: "Editar nomes, imagens, ícones, cores, ordem e publicação.", to: "/admin/categories", label: "Abrir categorias", icon: LayoutGrid },
  { title: "RUBI Store e Stories", detail: "Reutilizar editores existentes de seções, produtos e Stories.", to: "/admin/hub-catalog", label: "Abrir gestão da Store", icon: Store },
  { title: "Configurações e auditoria", detail: "Consultar configurações permitidas e o histórico auditado.", to: "/admin/settings", label: "Abrir configurações", icon: ShieldCheck },
] as const;

function SeasonalVisualAdminPage() {
  return (
    <main className="min-h-full bg-gradient-to-b from-primary/[0.04] via-background to-background">
      <div className="mx-auto max-w-7xl space-y-7 p-4 lg:p-8">
        <header className="relative isolate overflow-hidden rounded-[2rem] border bg-card p-6 shadow-sm sm:p-9">
          <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="gap-1.5"><Palette className="h-3 w-3" /> Shadow Master</Badge>
            <Badge variant="outline">Central em evolução</Badge>
            <Badge variant="outline">Somente consumidor final</Badge>
          </div>
          <h1 className="mt-4 max-w-3xl text-3xl font-black tracking-tight sm:text-5xl">Direção visual e campanhas sazonais</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
            Um ponto de entrada para coordenar a experiência visual do consumidor: home, feed, vídeos, categorias, navegação, RUBI Store e Stories. Os editores existentes continuam sendo as fontes de verdade enquanto a camada global de campanhas é construída.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button asChild className="rounded-xl"><Link to="/admin/banner-preview">Gerenciar banners <ArrowUpRight className="ml-2 h-4 w-4" /></Link></Button>
            <Button asChild variant="outline" className="rounded-xl"><Link to="/admin/hub-catalog">Gerenciar RUBI Store e Stories <ArrowUpRight className="ml-2 h-4 w-4" /></Link></Button>
          </div>
        </header>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Estado da central visual">
          <Card className="rounded-2xl"><CardContent className="flex items-center gap-3 p-5"><PanelsTopLeft className="h-6 w-6 text-primary" /><div><p className="text-2xl font-black">{surfaces.length}</p><p className="text-xs text-muted-foreground">Superfícies públicas mapeadas</p></div></CardContent></Card>
          <Card className="rounded-2xl"><CardContent className="flex items-center gap-3 p-5"><CheckCircle2 className="h-6 w-6 text-primary" /><div><p className="text-2xl font-black">4</p><p className="text-xs text-muted-foreground">Editores existentes conectados por atalho</p></div></CardContent></Card>
          <Card className="rounded-2xl"><CardContent className="flex items-center gap-3 p-5"><Eye className="h-6 w-6 text-primary" /><div><p className="text-2xl font-black">0</p><p className="text-xs text-muted-foreground">Previews globais comprovados</p></div></CardContent></Card>
          <Card className="rounded-2xl"><CardContent className="flex items-center gap-3 p-5"><CalendarDays className="h-6 w-6 text-primary" /><div><p className="text-2xl font-black">1</p><p className="text-xs text-muted-foreground">Campanha especificada, não publicada</p></div></CardContent></Card>
        </section>

        <section className="space-y-4">
          <div><p className="text-xs font-black uppercase tracking-[.18em] text-primary">Campanha piloto</p><h2 className="mt-1 text-2xl font-black">Natal RUBI 2026</h2><p className="mt-2 text-sm text-muted-foreground">Direção criativa preparada como referência privada. Ainda não é um tema salvo no banco nem está aplicado ao público.</p></div>
          <Card className="overflow-hidden rounded-[2rem] border-primary/20">
            <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,.8fr)]">
              <div className="relative isolate flex min-h-64 flex-col justify-end overflow-hidden bg-gradient-to-br from-[#102b50] via-[#081a32] to-[#030a15] p-6 text-white sm:p-9">
                <div className="pointer-events-none absolute -right-12 -top-16 -z-10 h-64 w-64 rounded-full border border-[#f4d99b]/30" />
                <div className="pointer-events-none absolute right-12 top-8 -z-10 h-36 w-36 rounded-full bg-[#e4c17d]/15 blur-2xl" />
                <Badge className="w-fit border border-[#d7b66e]/40 bg-[#d7b66e]/15 text-[#fff0c8]">Rascunho conceitual · não publicado</Badge>
                <p className="mt-5 text-xs font-black uppercase tracking-[.2em] text-[#b9d9ff]">Natal RUBI · 2026</p>
                <h3 className="mt-2 max-w-xl text-3xl font-black tracking-tight sm:text-4xl">Presentes que aproximam</h3>
                <p className="mt-3 max-w-lg text-sm leading-6 text-white/80">Uma atmosfera natalina neutra e premium, mantendo o azul-marinho e preto do Hub Eagles, com azul luminoso, prata e pequenos detalhes dourados.</p>
              </div>
              <div className="space-y-5 p-6 sm:p-8">
                <div><h3 className="font-bold">Paleta de referência</h3><div className="mt-3 flex gap-2" aria-label="Paleta de cores conceitual do Natal"><span title="Azul-marinho" className="h-10 flex-1 rounded-xl bg-[#102b50]" /><span title="Azul profundo" className="h-10 flex-1 rounded-xl bg-[#081a32]" /><span title="Azul luminoso" className="h-10 flex-1 rounded-xl bg-[#3d8fe8]" /><span title="Prata" className="h-10 flex-1 rounded-xl border bg-[#cbd8e8]" /><span title="Dourado" className="h-10 flex-1 rounded-xl bg-[#d7b66e]" /></div></div>
                <div className="space-y-2 text-sm"><p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> Direção visual documentada</p><p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> Superfícies do consumidor mapeadas</p><p className="flex items-center gap-2 text-muted-foreground"><Smartphone className="h-4 w-4" /> Preview responsivo global ainda pendente</p><p className="flex items-center gap-2 text-muted-foreground"><CalendarDays className="h-4 w-4" /> Agendamento e publicação ainda pendentes</p></div>
                <p className="text-xs leading-5 text-muted-foreground">Esta amostra é apenas uma referência visual estática. Não grava campanha, não altera a vitrine e não publica banners ou Stories.</p>
              </div>
            </div>
          </Card>
        </section>

        <section className="space-y-4">
          <div><p className="text-xs font-black uppercase tracking-[.18em] text-primary">Controles já existentes</p><h2 className="mt-1 text-2xl font-black">Edite nos módulos oficiais</h2><p className="mt-2 text-sm text-muted-foreground">Estes atalhos reaproveitam os editores existentes; não criam cópias de banners, categorias ou conteúdo editorial.</p></div>
          <div className="grid gap-3 md:grid-cols-2">
            {controls.map(({ title, detail, to, label, icon: Icon }) => <Card key={title} className="rounded-2xl"><CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-lg"><Icon className="h-5 w-5 text-primary" />{title}</CardTitle><CardDescription>{detail}</CardDescription></CardHeader><CardContent><Button asChild variant="outline" className="w-full justify-between rounded-xl"><Link to={to as any}>{label}<ArrowUpRight className="h-4 w-4" /></Link></Button></CardContent></Card>)}
          </div>
        </section>

        <section className="space-y-4">
          <div><p className="text-xs font-black uppercase tracking-[.18em] text-primary">Mapa da experiência</p><h2 className="mt-1 text-2xl font-black">Onde a campanha deverá chegar</h2></div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {surfaces.map((surface) => <Card key={surface.name} className="rounded-2xl"><CardContent className="p-4"><div className="flex items-center justify-between gap-2"><h3 className="font-bold">{surface.name}</h3><Badge variant="outline">{surface.scope}</Badge></div><p className="mt-2 text-sm leading-5 text-muted-foreground">{surface.detail}</p>{surface.route && surface.route.includes("$") ? <p className="mt-3 text-xs font-semibold text-muted-foreground">Rota dinâmica: <code>{surface.route}</code></p> : surface.route ? <a className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline" href={surface.route} target="_blank" rel="noreferrer">Abrir experiência pública <ArrowUpRight className="h-3 w-3" /></a> : <p className="mt-3 text-xs font-semibold text-muted-foreground">Componente global · sem rota independente</p>}</CardContent></Card>)}
          </div>
        </section>

        <Card className="rounded-2xl border-dashed">
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div><h2 className="font-bold">Limites de segurança desta primeira etapa</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Esta central é um hub de navegação e diagnóstico. Ainda não publica tema global, não altera CSS, não grava campanha e não muda produção. A próxima fatia precisa implementar preview isolado, contrato persistente versionado, autorização Owner no servidor, publicação auditada e rollback antes de habilitar controles globais.</p></div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
