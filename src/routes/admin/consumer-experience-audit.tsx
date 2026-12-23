import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, ArrowUpRight, CheckCircle2, ClipboardCheck, Eye, LockKeyhole, Palette, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/admin/consumer-experience-audit")({ component: ConsumerExperienceAudit });

const surfaces = [
  { name: "Início", scope: "Descoberta", route: "/", owner: "Home e composição pública", evidence: "Superfície mapeada; auditoria visual automatizada ainda não conectada." },
  { name: "Feed", scope: "Descoberta", route: "/feed", owner: "Feed e personalização", evidence: "Algoritmo existente; revisão visual por estado/dispositivo pendente." },
  { name: "Vídeos", scope: "Conteúdo", route: "/videos", owner: "Player e vínculos de produto", evidence: "Editor de vídeos existente; cobertura de estados e acessibilidade pendente." },
  { name: "Categorias", scope: "Navegação", route: "/categories", owner: "Taxonomia e apresentação", evidence: "Editor existente; tema global e preview coordenado pendentes." },
  { name: "Ofertas do dia", scope: "Descoberta", route: "/deals", owner: "Seleção diária e merchandising", evidence: "Rota própria /deals; regras existentes e consistência de campanhas ainda precisam de validação." },
  { name: "Ofertas", scope: "Descoberta", route: "/offers", owner: "Vitrine de ofertas", evidence: "Rota distinta /offers; não deve ser confundida com Ofertas do dia (/deals)." },
  { name: "Em alta", scope: "Descoberta", route: "/trending", owner: "Ranking de interesse", evidence: "Rota própria /trending; validar sinais, ordenação e estados sem afirmar causalidade comercial." },
  { name: "Busca", scope: "Descoberta", route: "/search", owner: "Busca e filtros", evidence: "Superfície mapeada; estados vazios, erro e filtros precisam de E2E dedicado." },
  { name: "Favoritos", scope: "Relacionamento", route: "/favorites", owner: "Lista pessoal", evidence: "Superfície mapeada; sincronização e estados sem itens precisam de E2E." },
  { name: "Histórico", scope: "Relacionamento", route: "/history", owner: "Histórico de navegação", evidence: "Superfície mapeada; privacidade, retenção e estados precisam de validação." },
  { name: "Alertas", scope: "Relacionamento", route: "/alerts", owner: "Alertas de preço e acompanhamento", evidence: "Rota pública confirmada em /alerts; ciclo de vida, preferências e entrega precisam de E2E." },
  { name: "Perfil", scope: "Conta", route: "/profile", owner: "Perfil e preferências", evidence: "Superfície mapeada; controles de privacidade e acessibilidade pendentes." },
  { name: "RUBI Store", scope: "Loja própria", route: "/hub-shop", owner: "Catálogo hub_products", evidence: "Editor de seções existente; não confundir com products do Marketplace." },
  { name: "Stories", scope: "Editorial", route: "/hub-shop", owner: "Stories e direitos editoriais", evidence: "Gestão existente; cobertura pública e expiração por campanha pendentes." },
  { name: "Catálogo Marketplace", scope: "Marketplace", route: "/products", owner: "Busca e listagem de products", evidence: "Catálogo Marketplace; não representa detalhe de produto nem RUBI Store." },
  { name: "Detalhe de produto Marketplace", scope: "Marketplace", route: "/product/$slug", owner: "Ficha de products por slug", evidence: "Validar preço, origem, mídia, avaliações e CTA na fonte Marketplace." },
  { name: "Detalhe de produto RUBI Store", scope: "Loja própria", route: "/hub-product/$productId", owner: "Ficha de hub_products por ID", evidence: "Validar conteúdo, preço cadastrado, mídia e pré-checkout na fonte RUBI Store." },
  { name: "Pré-checkout", scope: "Comercial", route: "/r/$code", owner: "RubiPreCheckout em link de indicação; fluxo Store em /hub-product/$productId", evidence: "Rota /r/$code resolve a indicação e renderiza RubiPreCheckout; no Store o mesmo componente é usado na ficha. Checkout externo continua externo." },
  { name: "Retorno do checkout", scope: "Comercial", route: "/hub-product/$productId", owner: "Estado de retorno dentro de RubiPreCheckout", evidence: "O retorno é observado na mesma página do produto via marcador local; não há rota pública /checkout/return comprovada. Retorno e declaração não comprovam pagamento." },
  { name: "Suporte", scope: "Confiança", route: null, owner: "SupportFloatingBubble montada no layout raiz", evidence: "Entrada global flutuante em __root; não é uma rota /support. Persistência, handoff humano e acessibilidade precisam de E2E." },
] as const;

const gaps = [
  { title: "Auditoria visual real por superfície", status: "Pendente", detail: "Capturas por viewport, comparação de estados, detecção de overflow e regressão visual ainda não estão conectadas a esta central." },
  { title: "Preview global isolado", status: "Pendente", detail: "Não há comprovação de uma prévia única que componha home, feed, vídeos, Store e Stories sem alterar a experiência publicada." },
  { title: "Tema global versionado", status: "Pendente", detail: "Não habilitar CSS ou configuração global improvisada. Requer contrato tipado, versão, validação e persistência autorizada." },
  { title: "Publicação coordenada e rollback", status: "Pendente", detail: "Agendamento por superfície existe em partes; campanha multissuperfície, trilha de aprovação e rollback global não estão comprovados." },
  { title: "Copiloto de diagnóstico", status: "Parcial", detail: "A central de gestão exibe heurísticas determinísticas explicáveis. Isso não é IA generativa nem auditoria automática de todas as telas." },
  { title: "Acessibilidade e jornada ponta a ponta", status: "Pendente", detail: "Exige evidência por dispositivo, teclado/leitor de tela, estados de erro/vazio e E2E do consumidor." },
] as const;

function ConsumerExperienceAudit() {
  const mapped = surfaces.length;
  return <main className="min-h-full bg-gradient-to-b from-primary/[0.035] via-background to-background">
    <div className="mx-auto max-w-7xl space-y-7 p-4 sm:p-6 lg:p-8">
      <header className="rounded-[2rem] border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap gap-2"><Badge className="gap-1.5"><ClipboardCheck className="h-3 w-3" /> Shadow Master</Badge><Badge variant="outline">Auditoria do consumidor final</Badge><Badge variant="outline">Inventário inicial · não homologação</Badge></div>
        <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">Auditoria da experiência do consumidor</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">Mapa central das superfícies, seus responsáveis e lacunas de controle. Esta tela organiza a auditoria; não afirma que as telas foram inspecionadas automaticamente nem que os critérios já passaram.</p>
        <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
          <Metric label="Superfícies inventariadas" value={mapped} note="Inventário inicial" icon={<Eye className="h-5 w-5" />} />
          <Metric label="Lacunas críticas mapeadas" value={gaps.filter(g => g.status === "Pendente").length} note="Precisam de implementação" icon={<AlertTriangle className="h-5 w-5" />} />
          <Metric label="Controles globais comprovados" value={0} note="Preview, tema e rollback" icon={<Palette className="h-5 w-5" />} />
          <Metric label="Heurísticas explicáveis" value={1} note="Camada parcial existente" icon={<CheckCircle2 className="h-5 w-5" />} />
        </div>
      </header>

      <section className="space-y-3">
        <div><p className="text-xs font-black uppercase tracking-[.18em] text-primary">Inventário funcional</p><h2 className="mt-1 text-2xl font-black">Todas as áreas públicas do consumidor</h2><p className="mt-1 text-sm text-muted-foreground">A evidência indica o que está mapeado e o que ainda precisa ser testado; não representa aprovação funcional.</p></div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {surfaces.map((surface) => <Card key={surface.name} className="rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2"><h3 className="font-bold">{surface.name}</h3><Badge variant="outline">{surface.scope}</Badge></div>
              <p className="mt-2 text-xs font-semibold text-muted-foreground">{surface.owner}</p>
              <p className="mt-2 text-sm leading-5 text-muted-foreground">{surface.evidence}</p>
              {surface.route ? <a href={surface.route} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">Abrir superfície <ArrowUpRight className="h-3 w-3" /></a> : <p className="mt-3 text-xs font-semibold text-muted-foreground">Componente global · sem rota independente</p>}
            </CardContent>
          </Card>)}
        </div>
      </section>

      <section className="space-y-3">
        <div><p className="text-xs font-black uppercase tracking-[.18em] text-primary">Lacunas de administração</p><h2 className="mt-1 text-2xl font-black">O que falta para a administração ser completa</h2></div>
        <div className="grid gap-3 lg:grid-cols-2">
          {gaps.map((gap) => <Card key={gap.title} className="rounded-2xl"><CardHeader className="pb-2"><CardTitle className="flex items-center justify-between gap-3 text-base">{gap.title}<Badge variant={gap.status === "Parcial" ? "secondary" : "outline"}>{gap.status}</Badge></CardTitle></CardHeader><CardContent><p className="text-sm leading-6 text-muted-foreground">{gap.detail}</p></CardContent></Card>)}
        </div>
      </section>

      <Card className="rounded-2xl border-dashed"><CardContent className="flex gap-3 p-5"><LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-primary" /><div><h3 className="font-bold">Limites e governança</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">Nenhuma ação de publicação ou alteração é executada nesta tela. Não cria tabelas, não grava configurações e não altera produção. Tema global, versionamento e rollback só devem ser habilitados com contrato tipado, autorização Owner no servidor e trilha auditável. Métricas de clique, visualização ou redirecionamento não comprovam venda nem pagamento.</p><div className="mt-3 flex flex-wrap gap-2"><a href="/admin/consumer-control-center" className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">Central de gestão <ArrowUpRight className="h-3 w-3" /></a><a href="/admin/seasonal-visual" className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">Direção visual sazonal <ArrowUpRight className="h-3 w-3" /></a></div></div></CardContent></Card>
    </div>
  </main>;
}

function Metric({label,value,note,icon}:{label:string;value:number;note:string;icon:React.ReactNode}) {
  return <Card className="rounded-2xl"><CardContent className="p-4"><div className="flex items-center justify-between gap-2 text-primary">{icon}<span className="text-2xl font-black tabular-nums">{value}</span></div><p className="mt-2 text-xs font-black uppercase tracking-wide">{label}</p><p className="mt-1 text-xs text-muted-foreground">{note}</p></CardContent></Card>;
}
