import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getPriceAlerts, getNotifications, deletePriceAlert, setPriceAlertActive, updatePriceAlertTarget, markNotificationRead, markAllNotificationsRead } from "@/lib/engagement.functions";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { Bell, BellOff, TrendingDown, Trash2, CheckCircle2, AlertCircle, ExternalLink, Pause, Play, Headset } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ConsumerDemoShelf } from "@/components/store/ConsumerDemoShelf";

const PAGE_REQUEST_TIMEOUT_MS = 12_000;

function withPageTimeout<T>(request: Promise<T>, message: string): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(message)), PAGE_REQUEST_TIMEOUT_MS);
  });
  return Promise.race([request, timeout]).finally(() => clearTimeout(timeoutId));
}

function notificationCategoryLabel(type: unknown): string {
  switch (type) {
    case "price_alert":
    case "price_drop":
      return "Produtos e ofertas";
    case "content_affinity":
      return "Conteúdos";
    case "retention":
      return "Descobertas RUBI";
    case "welcome":
      return "Conta";
    default:
      return "Atualização";
  }
}

export const Route = createFileRoute("/alerts")({
  head: () => ({
    meta: [
      { title: "Alertas de preço" },
      { name: "description", content: "Consulte os alertas de preço cadastrados e as notificações disponíveis na sua conta." },
      { property: "og:title", content: "Alertas de preço" },
      { property: "og:description", content: "Consulte os alertas de preço cadastrados e as notificações disponíveis na sua conta." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AlertsPage,
});

function AlertsPage() {
  const queryClient = useQueryClient();
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [sessionError, setSessionError] = useState(false);
  const [notificationFilter, setNotificationFilter] = useState<"all" | "unread" | "read">("all");
  
  const getAlertsFn = useServerFn(getPriceAlerts);
  const getNotifsFn = useServerFn(getNotifications);
  const deleteAlertFn = useServerFn(deletePriceAlert);
  const setPriceAlertActiveFn = useServerFn(setPriceAlertActive);
  const updatePriceAlertTargetFn = useServerFn(updatePriceAlertTarget);
  const [editingAlertId, setEditingAlertId] = useState<string | null>(null);
  const [targetPriceDraft, setTargetPriceDraft] = useState("");
  const markReadFn = useServerFn(markNotificationRead);
  const markAllReadFn = useServerFn(markAllNotificationsRead);

  useEffect(() => {
    let active = true;
    let authEventSeen = false;
    void withPageTimeout(supabase.auth.getSession(), "Session check timed out").then(({ data, error }) => {
      if (!active || authEventSeen) return;
      setSessionError(Boolean(error));
      setUserId(error ? null : data.session?.user?.id ?? null);
      setAuthReady(true);
    }).catch(() => {
      if (active && !authEventSeen) {
        setSessionError(true);
        setUserId(null);
        setAuthReady(true);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      setSessionError(false);
      setUserId(session?.user?.id ?? null);
      setAuthReady(true);
    });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  const { data: alerts, isLoading: loadingAlerts, isError: alertsError, refetch: refetchAlerts } = useQuery({
    queryKey: ["price-alerts", userId],
    queryFn: () => withPageTimeout(getAlertsFn(), "Price alerts request timed out"),
    enabled: authReady && !!userId,
    retry: false,
  });

  const { data: notifications, isLoading: loadingNotifs, isError: notificationsError, refetch: refetchNotifications } = useQuery({
    queryKey: ["notifications", userId],
    queryFn: () => withPageTimeout(getNotifsFn(), "Notifications request timed out"),
    enabled: authReady && !!userId,
    retry: false,
  });

  const deleteAlertMutation = useMutation({
    mutationFn: (alertId: string) => deleteAlertFn({ data: { alertId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["price-alerts", userId] });
      toast.success("Alerta de preço excluído.");
    },
    onError: () => toast.error("Não foi possível excluir este alerta. Tente novamente.")
  });

  const setAlertActiveMutation = useMutation({
    mutationFn: ({ alertId, isActive }: { alertId: string; isActive: boolean }) =>
      setPriceAlertActiveFn({ data: { alertId, isActive } }),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: ["price-alerts", userId] });
      toast.success(variables.isActive ? "Alerta de preço reativado." : "Alerta de preço pausado.");
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ["price-alerts", userId] });
      toast.error("Não foi possível alterar este alerta. Atualize a lista e tente novamente.");
    }
  });

  const updateAlertTargetMutation = useMutation({
    mutationFn: ({ alertId, targetPrice, expectedTargetPrice }: { alertId: string; targetPrice: number; expectedTargetPrice: number }) =>
      updatePriceAlertTargetFn({ data: { alertId, targetPrice, expectedTargetPrice } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["price-alerts", userId] });
      setEditingAlertId(null);
      setTargetPriceDraft("");
      toast.success("Preço-alvo atualizado.");
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ["price-alerts", userId] });
      toast.error("Não foi possível atualizar o preço-alvo. Confira o alerta e tente novamente.");
    }
  });

  const markReadMutation = useMutation({
    mutationFn: (notificationId: string) => markReadFn({ data: { notificationId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", userId] });
    },
    onError: () => toast.error("Não foi possível atualizar esta notificação.")
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => markAllReadFn(),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["notifications", userId] });
      toast.success(result.updated > 0 ? "Histórico atualizado." : "Não há notificações pendentes.");
    },
    onError: () => toast.error("Não foi possível atualizar o histórico.")
  });

  const unreadCount = notifications?.filter((notification) => !notification.read).length ?? 0;
  const filteredNotifications = (notifications ?? []).filter((notification) => notificationFilter === "all" || (notificationFilter === "unread" ? !notification.read : notification.read));

  if (!authReady) {
    return <div role="status" aria-label="Verificando sua conta" className="container mx-auto px-4 py-32 text-center text-muted-foreground">Verificando sua sessão…</div>;
  }

  if (sessionError) {
    return (
      <main data-rubi-page="alerts" role="alert" className="container mx-auto max-w-2xl px-4 py-24 text-center">
        <div className="rounded-[2rem] border border-destructive/20 bg-gradient-to-br from-card to-destructive/5 p-8 shadow-xl sm:p-12">
          <BellOff className="mx-auto mb-5 h-12 w-12 text-destructive/70" />
          <h1 className="text-2xl font-black tracking-tight">Não foi possível verificar sua sessão</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Sua conta não foi alterada. Tente atualizar a página para restabelecer a conexão.</p>
          <Button type="button" className="mt-6 rounded-xl" onClick={() => window.location.reload()}>Tentar novamente</Button>
        </div>
      </main>
    );
  }

  if (!userId) {
    return (
      <div className="container mx-auto py-32 px-4 text-center space-y-8">
        <div className="w-24 h-24 rounded-[2rem] bg-muted/20 border border-glass-border flex items-center justify-center mx-auto">
          <BellOff className="w-10 h-10 text-muted-foreground opacity-20" />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-black italic uppercase tracking-tighter">Acompanhe seus alertas</h1>
          <p className="text-muted-foreground max-w-md mx-auto">Entre na sua conta para acompanhar seus alertas de preço e notificações. Seus dados ficam vinculados ao seu próprio perfil.</p>
        </div>
        <Button asChild className="rounded-2xl h-14 px-8 font-black uppercase tracking-tighter">
          <Link to="/auth">Entrar ou criar conta</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-24 px-4 max-w-5xl space-y-12" data-rubi-page="alerts">
      <div className="space-y-4">
        <Badge variant="outline" className="px-5 py-2 rounded-full border-primary/30 bg-primary/5 text-primary glass-surface">
          <Bell className="w-3.5 h-3.5 mr-2" />
          SEUS ALERTAS E NOTIFICAÇÕES
        </Badge>
        <h1 className="text-6xl md:text-7xl font-black italic uppercase tracking-[-0.07em] leading-none">Centro de Alertas</h1>
        <p className="text-muted-foreground font-medium tracking-tight border-l-2 border-primary/20 pl-6">
          Acompanhe os alertas de preço que você configurou e as notificações da sua conta.
        </p>
      </div>

      <Tabs defaultValue="monitors" className="w-full space-y-8">
        <TabsList className="bg-glass border border-glass-border h-14 rounded-2xl p-1 w-full sm:w-auto">
          <TabsTrigger value="monitors" className="h-full rounded-xl px-8 font-black uppercase tracking-tighter italic data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">
            Alertas cadastrados ({alerts?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="history" className="h-full rounded-xl px-8 font-black uppercase tracking-tighter italic data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">
            Histórico de Sinais ({unreadCount} Novos)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="monitors" className="space-y-6">
          {loadingAlerts ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 rounded-3xl bg-muted/20 animate-pulse border border-glass-border" />
              ))}
            </div>
          ) : alertsError ? (
            <section role="alert" className="rounded-3xl border border-dashed p-8 text-center">
              <p className="font-semibold">Não foi possível carregar seus monitores de preço.</p>
              <Button type="button" className="mt-4 rounded-xl" onClick={() => void refetchAlerts()}>Tentar novamente</Button>
            </section>
          ) : alerts && alerts.length > 0 ? (
            <div className="grid gap-4">
              {alerts.map((alert: any) => (
                <Card key={alert.id} className="border-glass-border bg-glass backdrop-blur-xl rounded-3xl overflow-hidden hover:bg-white/5 transition-all group">
                  <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4 w-full">
                      <div className="w-20 h-20 rounded-2xl bg-muted overflow-hidden flex-shrink-0">
                        <img 
                          src={alert.products?.images?.[0]} 
                          alt="" 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest px-2 py-0 border-primary/20 text-primary">
                            {alert.products?.marketplaces?.name}
                          </Badge>
                          {alert.triggered_at ? (
                            <Badge className="bg-green-500/10 text-green-500 border-green-500/20 text-[8px] font-black uppercase tracking-widest">
                              Alerta disparado
                            </Badge>
                          ) : alert.is_active ? (
                            <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest">
                              Ativo
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                              Inativo
                            </Badge>
                          )}
                        </div>
                        <h3 className="text-lg font-black italic uppercase tracking-tighter truncate leading-tight">
                          {alert.products?.title}
                        </h3>
                        <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-tight text-muted-foreground">
                          <span>Atual: <span className="text-foreground">R$ {alert.products?.current_price}</span></span>
                          <span className="w-1 h-1 rounded-full bg-glass-border" />
                          <span>Alvo: <span className="text-primary">R$ {alert.target_price}</span></span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <Button asChild className="flex-1 sm:flex-none rounded-xl font-black uppercase tracking-tighter italic h-12 px-6">
                        <Link to="/product/$slug" params={{ slug: alert.products?.slug }}>
                          Engajar Produto
                        </Link>
                      </Button>
                      {!alert.triggered_at && (
                        <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          {editingAlertId === alert.id ? (
                            <>
                              <Input type="number" inputMode="decimal" min="0.01" max="100000000" step="0.01"
                                aria-label={`Novo preço-alvo para ${alert.products?.title || "produto"}`}
                                value={targetPriceDraft} onChange={(event) => setTargetPriceDraft(event.target.value)}
                                className="h-12 w-full sm:w-32 rounded-xl" />
                              <Button type="button" className="h-12 rounded-xl" aria-busy={updateAlertTargetMutation.isPending}
                                disabled={updateAlertTargetMutation.isPending || !Number.isFinite(Number(targetPriceDraft)) || Number(targetPriceDraft) <= 0}
                                onClick={() => updateAlertTargetMutation.mutate({ alertId: alert.id, targetPrice: Number(targetPriceDraft), expectedTargetPrice: Number(alert.target_price) })}>Salvar</Button>
                              <Button type="button" variant="ghost" className="h-12 rounded-xl" disabled={updateAlertTargetMutation.isPending}
                                onClick={() => { setEditingAlertId(null); setTargetPriceDraft(""); }}>Cancelar</Button>
                            </>
                          ) : (
                            <Button type="button" variant="outline" className="h-12 rounded-xl"
                              disabled={updateAlertTargetMutation.isPending || setAlertActiveMutation.isPending || deleteAlertMutation.isPending}
                              onClick={() => { setEditingAlertId(alert.id); setTargetPriceDraft(String(alert.target_price)); }}>Editar alvo</Button>
                          )}
                        </div>
                      )}
                      {!alert.triggered_at && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-12 rounded-xl"
                          aria-busy={setAlertActiveMutation.isPending}
                          disabled={setAlertActiveMutation.isPending || deleteAlertMutation.isPending || updateAlertTargetMutation.isPending}
                          onClick={() => setAlertActiveMutation.mutate({ alertId: alert.id, isActive: !alert.is_active })}
                        >
                          {alert.is_active ? <><Pause className="mr-2 h-4 w-4" /> Pausar</> : <><Play className="mr-2 h-4 w-4" /> Reativar</>}
                        </Button>
                      )}
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="w-12 h-12 rounded-xl text-destructive hover:bg-destructive/10 border border-glass-border"
                        aria-label="Excluir alerta de preço"
                        aria-busy={deleteAlertMutation.isPending || setAlertActiveMutation.isPending || updateAlertTargetMutation.isPending}
                        disabled={deleteAlertMutation.isPending || setAlertActiveMutation.isPending || updateAlertTargetMutation.isPending}
                        onClick={() => deleteAlertMutation.mutate(alert.id)}
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="py-24 text-center space-y-6 glass-surface rounded-[3rem] border border-glass-border">
              <div className="w-20 h-20 rounded-3xl bg-primary/5 border border-primary/10 flex items-center justify-center mx-auto text-primary/20">
                <TrendingDown className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black italic uppercase">Nenhum alerta cadastrado</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">Você pode cadastrar um alerta de preço na página de um produto Marketplace. O acompanhamento e a emissão de notificações dependem dos recursos e dados disponíveis na plataforma.</p>
              </div>
              <Button asChild variant="outline" className="rounded-xl font-black uppercase tracking-tighter border-primary/20 text-primary">
                <Link to="/feed">Iniciar Descoberta</Link>
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <div className="flex flex-wrap gap-2" aria-label="Filtrar notificações">
            <Button type="button" size="sm" variant={notificationFilter === "all" ? "default" : "outline"} className="rounded-xl" onClick={() => setNotificationFilter("all")}>Todas ({notifications?.length ?? 0})</Button>
            <Button type="button" size="sm" variant={notificationFilter === "unread" ? "default" : "outline"} className="rounded-xl" onClick={() => setNotificationFilter("unread")}>Não lidas ({unreadCount})</Button>
            <Button type="button" size="sm" variant={notificationFilter === "read" ? "default" : "outline"} className="rounded-xl" onClick={() => setNotificationFilter("read")}>Lidas ({(notifications?.length ?? 0) - unreadCount})</Button>
          </div>
          {!!notifications?.some(n => !n.read) && (
            <div className="flex justify-end">
              <Button variant="outline" size="sm" className="rounded-xl" onClick={() => markAllReadMutation.mutate()} aria-busy={markAllReadMutation.isPending || markReadMutation.isPending}
                disabled={markAllReadMutation.isPending || markReadMutation.isPending}>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                {markAllReadMutation.isPending ? "Atualizando..." : "Marcar todas como lidas"}
              </Button>
            </div>
          )}
          {loadingNotifs ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-20 rounded-2xl bg-muted/20 animate-pulse border border-glass-border" />
              ))}
            </div>
          ) : notificationsError ? (
            <section role="alert" className="rounded-3xl border border-dashed p-8 text-center">
              <p className="font-semibold">Não foi possível carregar suas notificações.</p>
              <Button type="button" className="mt-4 rounded-xl" onClick={() => void refetchNotifications()}>Tentar novamente</Button>
            </section>
          ) : filteredNotifications.length > 0 ? (
            <div className="grid gap-3">
              {filteredNotifications.map((notif: any) => (
                <div 
                  key={notif.id}
                  className={`p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                    notif.read 
                      ? 'bg-white/2 border-glass-border/50 opacity-60' 
                      : 'bg-primary/5 border-primary/20 shadow-lg shadow-primary/5'
                  }`}
                >
                  <div className={`mt-1 w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    (notif.type === 'price_drop' || notif.type === 'price_alert') ? 'bg-green-500/20 text-green-500' : 'bg-primary/20 text-primary'
                  }`}>
                    {notif.type === 'support_reply' ? <Headset size={20} /> : notif.type === 'price_drop' ? <TrendingDown size={20} /> : <AlertCircle size={20} />}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-start">
                      <div className="min-w-0 space-y-1">
                        <span className="inline-flex rounded-full border border-primary/15 bg-primary/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
                          {notificationCategoryLabel(notif.type)}
                        </span>
                        <h4 className={`text-sm font-black uppercase tracking-tight italic ${!notif.read && 'text-primary'}`}>
                          {notif.title}
                        </h4>
                      </div>
                      <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
                        {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                      {notif.body}
                    </p>
                    {!notif.read && (
                      <div className="pt-2 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                        <span className="text-[8px] font-black uppercase tracking-[0.2em] text-primary">Não lida</span>
                        <Button type="button" variant="ghost" size="sm" className="h-7 rounded-lg px-2 text-xs" onClick={() => markReadMutation.mutate(notif.id)} aria-busy={markReadMutation.isPending || markAllReadMutation.isPending}
                          disabled={markReadMutation.isPending || markAllReadMutation.isPending}>
                          Marcar como lida
                        </Button>
                      </div>
                    )}
                  </div>
                  {notif.product_id && notif.products?.slug ? (
                    <Button variant="ghost" size="icon" className="w-8 h-8 rounded-lg" asChild>
                      <Link to="/product/$slug" params={{ slug: notif.products.slug }} aria-label={`Abrir produto relacionado: ${notif.title}`}>
                        <ExternalLink size={14} />
                      </Link>
                    </Button>
                  ) : notif.product_id ? (
                    <span className="self-center text-[10px] font-medium text-muted-foreground">Produto indisponível</span>
                  ) : null}
                  {notif.type === "support_reply" && (
                    <div className="pt-2">
                      <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg text-xs" onClick={() => { if (!notif.read) markReadMutation.mutate(notif.id); try { window.sessionStorage.setItem("rubi_open_support_after_hydration", "1"); } catch { /* storage may be unavailable */ } window.dispatchEvent(new Event("rubi:open-support")); }}>
                        Abrir atendimento
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-24 text-center space-y-6 opacity-30">
              <Bell className="w-12 h-12 mx-auto" />
              <p className="text-[10px] font-black uppercase tracking-widest">{notificationFilter === "unread" ? "Nenhuma notificação não lida" : notificationFilter === "read" ? "Nenhuma notificação lida" : "Histórico de Sinais Vazio"}</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
      <div className="mt-10"><ConsumerDemoShelf area="notifications" /></div>
    </div>
  );
}
