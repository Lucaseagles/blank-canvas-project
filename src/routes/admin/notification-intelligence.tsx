import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Activity, Bell, CheckCircle2, Eye, Send, Users, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getNotificationIntelligence } from "@/lib/notification-intelligence.functions";

export const Route = createFileRoute("/admin/notification-intelligence")({ component: NotificationIntelligencePage });

function NotificationIntelligencePage() {
  const getData = useServerFn(getNotificationIntelligence);
  const query = useQuery({ queryKey: ["notification-intelligence"], queryFn: () => getData({ data: undefined }) });
  if (query.isLoading) return <div className="container mx-auto px-4 py-12 text-sm text-muted-foreground">Carregando Notification Intelligence…</div>;
  if (query.isError) return <div className="container mx-auto px-4 py-12 text-sm text-destructive">Falha ao carregar: {query.error.message}</div>;
  const d = query.data && typeof query.data === "object" && !Array.isArray(query.data) ? query.data : {};
  const metric = (key: string): number => {
    const value = d[key];
    return typeof value === "number" && Number.isFinite(value) ? value : 0;
  };
  return <div className="container mx-auto space-y-8 px-4 py-8 lg:px-8 lg:py-12">
    <header>
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-widest"><Bell className="h-3 w-3"/> Notification Intelligence</div>
      <h1 className="text-4xl font-black uppercase italic tracking-tighter lg:text-6xl">Notification <span className="text-primary">Intelligence</span></h1>
      <p className="mt-3 max-w-3xl text-sm text-muted-foreground">Visão operacional de filas e registros existentes. Status de envio é o registro interno disponível; sem recibo verificável do provedor, não comprova entrega no dispositivo.</p>
    </header>
    <section aria-label="Processamento de notificações" className="space-y-3">
      <h2 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Processamento · últimos 30 dias</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric icon={Bell} title="Logs registrados" value={metric("logs_30d")}/>
        <Metric icon={Activity} title="Na fila" value={metric("queued_30d")}/>
        <Metric icon={Send} title="Status sent / success" value={metric("sent_30d")}/>
        <Metric icon={CheckCircle2} title="Status delivered registrado" value={metric("delivered_30d")}/>
        <Metric icon={XCircle} title="Falhas" value={metric("failed_30d")}/>
        <Metric icon={Activity} title="Outros status / desconhecidos" value={metric("other_status_30d")}/>
      </div>
      <p className="text-xs text-muted-foreground">“Status sent / success” e “Status delivered registrado” são contagens de estados gravados no log. Sem callback/recibo do provedor comprovado, delivered continua sendo status interno, não prova de entrega. Status diferentes dos mapeados são exibidos separadamente como desconhecidos.</p>
    </section>
    <section aria-label="Leitura na central do aplicativo" className="space-y-3">
      <h2 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Central do aplicativo · últimos 30 dias</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric icon={Eye} title="Lidas no aplicativo" value={metric("read_30d")}/>
        <Metric icon={Bell} title="Não lidas no aplicativo" value={metric("unread_30d")}/>
        <Metric icon={Activity} title="Leitura sem estado informado" value={metric("read_unknown_30d")}/>
      </div>
      <p className="text-xs text-muted-foreground">Leitura na central é um estado interno do aplicativo; não comprova abertura de e-mail ou entrega de Push. Registros sem estado de leitura são mostrados separadamente, sem serem classificados como lidos ou não lidos. Registros sem estado de leitura permanecem separados.</p>
    </section>
    <section aria-label="Configurações de notificação" className="space-y-3">
      <h2 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Configurações e disponibilidade</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric icon={Bell} title="Templates ativos" value={metric("active_templates")}/>
        <Metric icon={Users} title="Assinaturas Push registradas" value={metric("users_with_push")}/>
        <Metric icon={Users} title="Reengajamento com escolha explícita" value={metric("retention_enabled")}/>
        <Metric icon={Bell} title="Preferências com Push habilitado" value={metric("push_enabled")}/>
      </div>
      <p className="text-xs text-muted-foreground">Push habilitado nas preferências e assinatura Push registrada são indicadores distintos; ambos dependem também da permissão do navegador e da configuração do provedor.</p>
    </section>
    <Card className="rounded-3xl"><CardContent className="flex flex-col gap-3 p-6 md:flex-row md:items-center md:justify-between"><div><div className="text-xs font-black uppercase tracking-widest">Templates e histórico</div><p className="mt-1 text-sm text-muted-foreground">A administração existente continua em Notificações; este painel separa processamento, confirmação do provedor e leitura no aplicativo.</p></div><a href="/admin/notifications" className="rounded-xl border px-4 py-2 text-sm font-bold">Abrir central</a></CardContent></Card>
  </div>;
}
function Metric({ icon: Icon, title, value }: { icon: typeof Bell; title: string; value: string | number }) { return <Card className="rounded-3xl"><CardContent className="p-5"><Icon className="h-4 w-4 text-primary"/><div className="mt-3 text-[10px] font-black uppercase tracking-widest text-muted-foreground">{title}</div><div className="mt-1 text-3xl font-black">{value}</div></CardContent></Card>; }
