import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { User, Shield, Sparkles, LogOut, Bell, Zap, Share2, Copy, Users, Eye, Heart, ShoppingBag, Activity, Crown, ArrowUpRight } from "lucide-react";
import { useNotificationPreferences } from "@/hooks/useNotificationPreferences";
import { getReferralInfo } from "@/lib/referral.functions";
import { getUserGamificationStats } from "@/lib/gamification.functions";
import { GamificationDashboard } from "@/components/GamificationDashboard";
import { useActivityTracker } from "@/hooks/useActivityTracker";
import { trackEvent } from "@/lib/analytics";
import { ConsumerDemoShelf } from "@/components/store/ConsumerDemoShelf";
import { updateSocialProofOptOut } from "@/lib/social-proof.functions";
import { socialProofNoticesEnabled, setSocialProofNoticesEnabled, SOCIAL_PROOF_VISIBILITY_EVENT } from "@/lib/rubi-social-proof-visibility";
import { ProfileStorefront } from "@/components/profile/ProfileStorefront";
import { RubiAffiliateMiniInvite } from "@/components/profile/RubiAffiliateMiniInvite";
import { ReferralLeaderboard } from "@/referral/ReferralLeaderboard";
import { ReferralTiers } from "@/referral/ReferralTiers";
import { getConsumerPurchaseFollowup } from "@/lib/consumer-purchase-followup.functions";
import { withConsumerRequestTimeout } from "@/lib/consumer-request-guard";

export const Route = createFileRoute("/profile")({ head: () => ({ meta: [{ title: "Perfil — Sua Conta" }, { name: "description", content: "Perfil, loja, favoritos, atividade, preferências e configurações." }] }), component: ProfilePage });

function ProfilePage() {
  const navigate = useNavigate(); const queryClient = useQueryClient(); const [userId, setUserId] = useState<string | null>(null); const [accountEmail, setAccountEmail] = useState<string | null>(null); const [emailConfirmedAt, setEmailConfirmedAt] = useState<string | null>(null); const [resendingConfirmation, setResendingConfirmation] = useState(false); const [authReady, setAuthReady] = useState(false); const [authError, setAuthError] = useState(false); const [displayName, setDisplayName] = useState(""); const [selectedCategories, setSelectedCategories] = useState<string[]>([]); const [selectedMarketplaces, setSelectedMarketplaces] = useState<string[]>([]);
  useActivityTracker();
  useEffect(() => {
    let mounted = true;
    let authEventSeen = false;
    const applySession = (nextUserId: string | null, nextEmail: string | null = null, nextEmailConfirmedAt: string | null = null) => {
      if (!mounted) return;
      setAuthError(false);
      setUserId(nextUserId);
      setAccountEmail(nextEmail);
      setEmailConfirmedAt(nextEmailConfirmedAt);
      setAuthReady(true);
      if (!nextUserId) void navigate({ to: "/auth" });
    };
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      applySession(session?.user?.id ?? null, session?.user?.email ?? null, session?.user?.email_confirmed_at ?? null);
    });
    void withConsumerRequestTimeout(
      supabase.auth.getUser(),
      "Não foi possível verificar sua sessão. Tente novamente.",
    ).then(({ data, error }) => {
      if (!mounted || authEventSeen) return;
      if (error) {
        setAuthError(true);
        setAuthReady(true);
        return;
      }
      applySession(data.user?.id ?? null, data.user?.email ?? null, data.user?.email_confirmed_at ?? null);
    }).catch(() => {
      if (!mounted || authEventSeen) return;
      setAuthError(true);
      setAuthReady(true);
    });
    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [navigate]);
  const { data: profile } = useQuery({ queryKey: ["profile", userId], queryFn: async () => { const { data, error } = await supabase.from("profiles").select("display_name").eq("user_id", userId!).maybeSingle(); if (error) throw error; if (data) setDisplayName(data.display_name || ""); return data; }, enabled: !!userId, staleTime: 30_000, gcTime: 5 * 60_000 });
  const { data: preferences } = useQuery({ queryKey: ["user-preferences", userId], queryFn: async () => { const { data, error } = await supabase.from("user_preferences").select("preferred_categories,preferred_marketplaces").eq("user_id", userId!).maybeSingle(); if (error) throw error; setSelectedCategories(data?.preferred_categories || []); setSelectedMarketplaces(data?.preferred_marketplaces || []); return data; }, enabled: !!userId, staleTime: 30_000, gcTime: 5 * 60_000 });
  const { data: interests = [] } = useQuery({ queryKey: ["user-interests", userId], queryFn: async () => { const { data, error } = await supabase.from("user_interests").select("score, categories(name)").eq("user_id", userId!).order("score", { ascending: false }); if (error) throw error; return data || []; }, enabled: !!userId, staleTime: 30_000, gcTime: 5 * 60_000 });
  const { data: categories = [] } = useQuery({ queryKey: ["all-categories"], queryFn: async () => { const { data, error } = await supabase.from("categories").select("id,name").eq("is_active", true); if (error) throw error; return data || []; }, staleTime: 60_000, gcTime: 5 * 60_000 });
  const { data: marketplaces = [] } = useQuery({ queryKey: ["all-marketplaces"], queryFn: async () => { const { data, error } = await supabase.from("marketplaces").select("id,name").eq("status", "active"); if (error) throw error; return data || []; }, staleTime: 60_000, gcTime: 5 * 60_000 });
  useEffect(() => {
    if (profile) setDisplayName(profile.display_name || "");
  }, [profile]);
  useEffect(() => {
    if (preferences) {
      setSelectedCategories(preferences.preferred_categories || []);
      setSelectedMarketplaces(preferences.preferred_marketplaces || []);
    }
  }, [preferences]);
  const getPurchaseFollowupFn = useServerFn(getConsumerPurchaseFollowup);
  const { data: purchaseDeclarations = [], isLoading: purchaseDeclarationsLoading, error: purchaseDeclarationsError } = useQuery({
    queryKey: ["consumer-purchase-declarations", userId],
    queryFn: async () => {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (sessionError || !accessToken) throw new Error("Sessão expirada. Entre novamente.");
      return getPurchaseFollowupFn({ data: { accessToken } });
    },
    enabled: !!userId,
  });
  const getGamificationFn = useServerFn(getUserGamificationStats);
  const { data: gamification } = useQuery({ queryKey: ["gamification-stats", userId], queryFn: () => getGamificationFn({ data: {} as never }), enabled: !!userId });
  const saveProfile = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("Usuário não autenticado");

      const [profileResult, preferencesResult] = await Promise.allSettled([
        supabase.from("profiles")
          .update({ display_name: displayName, updated_at: new Date().toISOString() })
          .eq("user_id", userId)
          .select("user_id")
          .maybeSingle(),
        supabase.from("user_preferences")
          .upsert({
            user_id: userId,
            preferred_categories: selectedCategories,
            preferred_marketplaces: selectedMarketplaces,
          }, { onConflict: "user_id" })
          .select("user_id")
          .maybeSingle(),
      ]);

      const profileSaved = profileResult.status === "fulfilled"
        && !profileResult.value.error
        && Boolean(profileResult.value.data?.user_id);
      const preferencesSaved = preferencesResult.status === "fulfilled"
        && !preferencesResult.value.error
        && Boolean(preferencesResult.value.data?.user_id);

      const profileFailure = profileResult.status === "rejected"
        ? profileResult.reason instanceof Error ? profileResult.reason.message : "Falha ao salvar os dados do perfil."
        : profileResult.value.error?.message ?? (!profileResult.value.data ? "Perfil não encontrado para esta conta." : null);
      const preferencesFailure = preferencesResult.status === "rejected"
        ? preferencesResult.reason instanceof Error ? preferencesResult.reason.message : "Falha ao salvar as preferências."
        : preferencesResult.value.error?.message ?? (!preferencesResult.value.data ? "Preferências não confirmadas pelo servidor." : null);

      if (!profileSaved && !preferencesSaved) {
        throw new Error("Não foi possível salvar o perfil nem as preferências. " + [profileFailure, preferencesFailure].filter(Boolean).join(" "));
      }

      if (profileSaved && preferencesSaved) {
        try {
          await trackEvent("PREFERENCE_UPDATED");
        } catch (error) {
          console.error("Não foi possível registrar o evento de atualização do perfil:", error);
        }
      }

      return { profileSaved, preferencesSaved, profileFailure, preferencesFailure };
    },
    onSuccess: (result) => {
      if (result.profileSaved) queryClient.invalidateQueries({ queryKey: ["profile", userId] });
      if (result.preferencesSaved) queryClient.invalidateQueries({ queryKey: ["user-preferences", userId] });

      if (result.profileSaved && result.preferencesSaved) {
        toast.success("Perfil e preferências atualizados com sucesso.");
        return;
      }

      const savedPart = result.profileSaved ? "Os dados do perfil foram salvos." : "As preferências foram salvas.";
      const failedPart = [result.profileFailure, result.preferencesFailure].filter(Boolean).join(" ");
      toast.warning("Salvamento parcial. " + savedPart + " " + failedPart + " Revise e tente novamente.");
    },
    onError: (error) => toast.error(error.message),
  });
  const handleResendConfirmation = async () => {
    if (!accountEmail || emailConfirmedAt || resendingConfirmation) return;
    setResendingConfirmation(true);
    try {
      const { error } = await supabase.auth.resend({ type: "signup", email: accountEmail });
      if (error) throw error;
      toast.success("Enviamos um novo link de confirmação para o e-mail da sua conta.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível reenviar a confirmação agora.");
    } finally {
      setResendingConfirmation(false);
    }
  };
  const handleLogout = async () => { await supabase.auth.signOut(); navigate({ to: "/auth" }); };
  if (authError) return <main role="alert" className="mx-auto grid min-h-[60vh] max-w-2xl place-items-center px-4 text-center"><div><h1 className="text-2xl font-black">Não foi possível verificar sua sessão</h1><p className="mt-3 text-sm text-muted-foreground">O perfil não foi alterado. Verifique sua conexão e tente novamente.</p><Button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl">Tentar novamente</Button></div></main>;
  if (!authReady || !userId) return <main role="status" aria-label="Verificando sua conta" className="grid min-h-[60vh] place-items-center px-4 text-sm font-bold text-muted-foreground">Verificando sua conta...</main>;
  const interestMax = Math.max(1, Number(interests[0]?.score || 1)); const firstName = displayName || "você";
  return <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background container mx-auto w-full max-w-7xl px-3 sm:px-5 lg:px-8 pt-20 sm:pt-24 pb-24"><header className="relative mb-6 overflow-hidden rounded-[2rem] border border-primary/15 bg-gradient-to-br from-[#eaf4ff] via-[#f4f8ff] to-[#dceaff] p-6 text-[#102b50] shadow-[0_24px_70px_-45px_rgba(16,43,80,.28)] dark:from-[#102b50] dark:via-[#081a32] dark:to-[#030a15] dark:text-[#eaf4ff] sm:p-9"><div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl"/><div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><div className="inline-flex items-center gap-2 rounded-full border border-current/15 bg-white/40 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.18em] dark:bg-white/5"><Crown className="h-3.5 w-3.5"/> Seu espaço RUBI</div><h1 className="mt-4 text-3xl font-black tracking-[-.045em] sm:text-5xl">Olá, {firstName} <span aria-hidden="true">✦</span></h1><p className="mt-2 max-w-xl text-sm leading-6 opacity-75 sm:text-base">Sua experiência, suas descobertas e suas oportunidades reunidas em um só lugar.</p></div><div className="inline-flex items-center gap-2 self-start rounded-2xl border border-current/15 bg-white/45 px-4 py-3 text-xs font-bold shadow-sm dark:bg-white/5 sm:self-auto"><Sparkles className="h-4 w-4"/> Personalize sua RUBI <ArrowUpRight className="h-4 w-4"/></div></div></header><div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]"><aside className="space-y-5"><Card className="overflow-hidden rounded-[1.75rem] border-border/70 bg-card/90 shadow-[0_16px_45px_-35px_rgba(40,20,35,.35)] backdrop-blur-xl"><div className="relative h-20 bg-muted/60"><div className="absolute -bottom-8 left-1/2 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-2xl border-4 border-card bg-primary text-primary-foreground"><User className="h-7 w-7" /></div></div><CardContent className="px-5 pb-5 pt-12 text-center"><h2 className="break-words text-xl font-black tracking-tight text-foreground">{firstName}</h2><p className="mt-1 text-sm text-muted-foreground">Sua experiência RUBI</p><div className="mt-2 space-y-1"><p className="break-all text-xs text-muted-foreground">{accountEmail || "E-mail não disponível"}</p><span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold ${emailConfirmedAt ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-700"}`}>{emailConfirmedAt ? "E-mail confirmado" : "E-mail ainda não confirmado"}</span>{!emailConfirmedAt && accountEmail && <Button type="button" variant="ghost" size="sm" onClick={() => void handleResendConfirmation()} disabled={resendingConfirmation} className="mx-auto mt-1 h-8 text-xs">{resendingConfirmation ? "Enviando…" : "Reenviar confirmação"}</Button>}</div><div className="grid grid-cols-3 gap-2 mt-6"><ActivityMetric icon={Heart} label="Favoritos" table="favorites" userId={userId} /><ActivityMetric icon={Bell} label="Alertas" table="notifications" userId={userId} /><ActivityMetric icon={Activity} label="Atividade" table="analytics_events" userId={userId} /></div><Button onClick={handleLogout} variant="outline" className="mt-5 h-10 w-full rounded-xl border-destructive/20 text-sm font-medium text-destructive hover:bg-destructive/5"><LogOut className="w-3.5 h-3.5 mr-2" /> Sair</Button></CardContent></Card><Card className="rounded-2xl border-border bg-card shadow-sm"><CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground"><Shield className="w-4 h-4" /> Seus interesses</CardTitle><CardDescription className="text-xs">Categorias que ajudam a personalizar suas descobertas.</CardDescription></CardHeader><CardContent className="space-y-4">{interests.length ? interests.slice(0, 5).map((item: any, index: number) => <div key={index} className="space-y-1.5"><div className="flex justify-between text-[10px] font-bold uppercase"><span className="truncate mr-2">{item.categories?.name || "Categoria"}</span></div><div aria-hidden="true" className="h-1.5 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(100, Number(item.score || 0) / interestMax * 100)}%` }} /></div></div>) : <div className="py-6 text-center opacity-40"><Sparkles className="w-7 h-7 mx-auto mb-2" /><p className="text-[10px] font-black uppercase tracking-widest">Aguardando sinais</p></div>}</CardContent></Card></aside><section className="min-w-0"><Tabs defaultValue="store" className="w-full"><div className="overflow-x-auto pb-2 -mx-1 px-1 scrollbar-thin"><TabsList className="inline-flex h-11 min-w-max rounded-2xl border border-primary/10 bg-muted/50 p-1.5"><TabsTrigger value="store" className="rounded-xl px-3 py-2 text-sm font-semibold data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-md">Minha Loja</TabsTrigger><TabsTrigger value="purchases" className="rounded-lg px-3 text-sm font-medium">Acompanhamento</TabsTrigger><TabsTrigger value="overview" className="rounded-lg px-3 text-sm font-medium">Visão Geral</TabsTrigger><TabsTrigger value="gamification" className="rounded-lg px-3 text-sm font-medium">XP</TabsTrigger><TabsTrigger value="preferences" className="rounded-lg px-3 text-sm font-medium">Preferências</TabsTrigger><TabsTrigger value="notifications" className="rounded-lg px-3 text-sm font-medium">Sinais</TabsTrigger><TabsTrigger value="referral" className="rounded-lg px-3 text-sm font-medium">Rede</TabsTrigger></TabsList></div><TabsContent value="store" className="mt-4"><ProfileStorefront userId={userId} /></TabsContent><TabsContent value="purchases" className="mt-4 space-y-4">
  <Card className="rounded-2xl border-border bg-card shadow-sm">
    <CardHeader className="p-5 sm:p-6">
      <CardTitle className="text-xl font-semibold tracking-tight">Acompanhamento de compras</CardTitle>
      <CardDescription>Declarações enviadas por você após retornar de um checkout externo. Elas ainda não são pedidos confirmados nem comprovantes de pagamento.</CardDescription>
    </CardHeader>
    <CardContent className="p-5 sm:p-6 pt-0 space-y-3">
      {purchaseDeclarationsLoading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Carregando seus acompanhamentos...</p>
      ) : purchaseDeclarationsError ? (
        <p role="alert" className="py-8 text-center text-sm text-muted-foreground">Não foi possível carregar seus acompanhamentos agora. Tente novamente mais tarde.</p>
      ) : purchaseDeclarations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <ShoppingBag className="mx-auto mb-3 h-8 w-8 text-primary" />
          <p className="font-semibold">Nenhuma declaração registrada</p>
          <p className="mt-1 text-sm text-muted-foreground">Quando você informar à RUBI que realizou uma compra após voltar do checkout, ela aparecerá aqui aguardando conciliação.</p>
        </div>
      ) : purchaseDeclarations.map((declaration) => {
        const origin = declaration.origin === "partner" ? "Link de parceiro" : "RUBI Store";
        return (
          <div key={declaration.id} className="flex flex-col gap-3 rounded-xl border border-border bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              {declaration.product?.image_url ? (
                <img src={declaration.product.image_url} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-xl border border-border object-cover" />
              ) : (
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><ShoppingBag className="h-5 w-5" /></div>
              )}
              <div className="min-w-0">
                <p className="truncate font-semibold">{declaration.product?.title ?? "Produto indisponível no catálogo"}</p>
                <p className="mt-1 text-xs text-muted-foreground">{origin} · {new Date(declaration.created_at).toLocaleString("pt-BR")}</p>
                <p className="mt-1 text-xs text-muted-foreground">Declaração enviada por você</p>
              </div>
            </div>
            <Badge variant="outline" className="w-fit border-amber-500/30 text-amber-600">Aguardando conciliação externa</Badge>
          </div>
        );
      })}
      <p className="text-xs text-muted-foreground">Somente evidência externa válida, após revisão e conciliação autorizada, poderá confirmar uma compra. O retorno e a declaração não alteram o estado financeiro.</p>
    </CardContent>
  </Card>
</TabsContent><TabsContent value="overview" className="mt-4 space-y-5"><Card className="rounded-2xl border-border bg-card shadow-sm"><CardHeader className="p-6 sm:p-8"><CardTitle className="text-xl font-semibold tracking-tight">Seu perfil em uma visão</CardTitle><CardDescription>Dados reais do seu comportamento no sistema.</CardDescription></CardHeader><CardContent className="p-6 sm:p-8 pt-0 grid grid-cols-2 md:grid-cols-4 gap-3"><ActivityMetric icon={Heart} label="Favoritos" table="favorites" userId={userId} /><ActivityMetric icon={Bell} label="Notificações" table="notifications" userId={userId} /><ActivityMetric icon={Eye} label="Eventos" table="analytics_events" userId={userId} /><ActivityMetric icon={ShoppingBag} label="Alertas de preço" table="price_alerts" userId={userId} /></CardContent></Card></TabsContent><TabsContent value="gamification" className="mt-4"><GamificationDashboard points={gamification?.points || 0} streak={gamification?.streak || 0} badges={gamification?.badges || []} missions={gamification?.missions || []} /></TabsContent><TabsContent value="preferences" className="mt-4"><Card className="rounded-2xl border-border bg-card shadow-sm"><CardHeader className="p-6 sm:p-8"><CardTitle className="text-xl font-semibold tracking-tight">Preferências de descoberta</CardTitle><CardDescription>Essas escolhas alimentam a personalização do feed.</CardDescription></CardHeader><CardContent className="p-6 sm:p-8 pt-0 space-y-8"><PreferenceGroup title="Categorias" items={categories} selected={selectedCategories} setSelected={setSelectedCategories} /><PreferenceGroup title="Marketplaces" items={marketplaces} selected={selectedMarketplaces} setSelected={setSelectedMarketplaces} /><Button onClick={() => saveProfile.mutate()} disabled={saveProfile.isPending} className="w-full h-14 rounded-2xl font-black uppercase tracking-widest">{saveProfile.isPending ? "Salvando..." : "Salvar preferências"}</Button></CardContent></Card></TabsContent><TabsContent value="notifications" className="mt-4"><NotificationSettings userId={userId} /></TabsContent><TabsContent value="referral" className="mt-4 space-y-5"><ReferralPanel userId={userId} /><ReferralTiers userId={userId} /><ReferralLeaderboard userId={userId} /></TabsContent></Tabs><div className="mt-8"><ConsumerDemoShelf area="profile" /><div className="mt-6"><ConsumerDemoShelf area="purchases" /></div><div className="mt-6"><ConsumerDemoShelf area="gamification" /></div><div className="mt-6"><ConsumerDemoShelf area="preferences" /></div><div className="mt-6"><ConsumerDemoShelf area="referrals" /></div></div></section></div><RubiAffiliateMiniInvite userId={userId}/></main>;
}
function PreferenceGroup({ title, items, selected, setSelected }: { title: string; items: Array<{ id: string; name: string | null }>; selected: string[]; setSelected: (v: string[]) => void }) { return <div className="space-y-3"><Label className="text-[10px] font-black uppercase tracking-[.2em] text-primary">{title}</Label><div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{items.map(item => { const active = selected.includes(item.id); return <button type="button" key={item.id} onClick={() => setSelected(active ? selected.filter(id => id !== item.id) : [...selected, item.id])} className={`flex items-center gap-2 p-3 rounded-xl border text-left transition-all ${active ? "bg-primary/10 border-primary text-primary" : "bg-white/5 border-glass-border hover:bg-white/10"}`}><Checkbox checked={active} className="pointer-events-none" /><span className="text-[10px] font-black uppercase truncate">{item.name}</span></button>; })}</div></div>; }
function ActivityMetric({ icon: Icon, label, table, userId }: { icon: any; label: string; table: string; userId: string }) { const { data, isPending, isError } = useQuery({ queryKey: ["profile-count", table, userId], queryFn: async () => { const { count, error } = await supabase.from(table as any).select("id", { count: "exact", head: true }).eq("user_id", userId); if (error) throw error; return count ?? 0; }, enabled: !!userId }); const value = isPending ? "…" : isError ? "—" : data ?? 0; return <div className="rounded-2xl border border-glass-border bg-white/[.03] p-4" aria-label={`${label}: ${isError ? "indisponível" : isPending ? "carregando" : value}`}><Icon className="w-4 h-4 text-primary mb-3" /><div className="text-2xl font-black" aria-live="polite">{value}</div><div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{label}</div>{isError && <p className="mt-1 text-[10px] text-muted-foreground">Não foi possível carregar</p>}</div>; }
function MiniStat({ icon: Icon, label, value }: { icon: any; label: string; value: string; userId: string }) { return <div className="rounded-xl bg-white/[.03] border border-white/5 p-2"><Icon className="w-3.5 h-3.5 mx-auto text-primary" /><div className="text-[9px] font-black uppercase tracking-wider text-muted-foreground mt-1">{label}</div>{value && <div className="text-xs font-black">{value}</div>}</div>; }
function NotificationSettings({ userId }: { userId: string }) { const [showActivityNotices,setShowActivityNotices] = useState(true); useEffect(()=>{const sync=()=>setShowActivityNotices(socialProofNoticesEnabled());sync();window.addEventListener(SOCIAL_PROOF_VISIBILITY_EVENT,sync);return()=>window.removeEventListener(SOCIAL_PROOF_VISIBILITY_EVENT,sync);},[]); const queryClient = useQueryClient(); const { preferences: prefs, isLoading: prefsLoading, error: prefsError, webPush, updatePreferences } = useNotificationPreferences(userId); const { data: socialProof, isLoading: socialProofLoading, isError: socialProofError } = useQuery({ queryKey: ["social-proof-opt-in", userId], queryFn: async () => { const { data, error } = await supabase.from("user_preferences").select("show_in_social_proof").eq("user_id", userId).maybeSingle(); if (error) throw error; return data ? (data as any).show_in_social_proof === true : null; }, enabled: !!userId }); const privacy = useMutation({ mutationFn: (enabled: boolean) => updateSocialProofOptOut({ data: { userId, enabled } }), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["social-proof-opt-in", userId] }) }); return <Card className="rounded-2xl border-border bg-card shadow-sm"><CardHeader className="p-6 sm:p-8"><CardTitle className="text-xl font-semibold tracking-tight">Configurações de sinais</CardTitle><CardDescription>Controle notificações e privacidade da prova social.</CardDescription><p role="note" className="mt-2 text-xs leading-5 text-muted-foreground">O registro de atualização é compartilhado pelo conjunto de preferências e não identifica quais opções foram alteradas individualmente. Um registro existente não comprova escolha específica para cada opção; valores também podem refletir padrões do sistema.</p></CardHeader><CardContent className="p-6 sm:p-8 pt-0 space-y-3"><p role="note" className="rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-xs leading-5 text-muted-foreground">A configuração de prova social reflete o valor atualmente armazenado. O modelo atual não registra se essa opção foi escolhida explicitamente; portanto, esse estado não deve ser tratado como comprovante de consentimento.</p>{!prefsLoading && !prefsError && !prefs?.updated_at && <p role="status" className="rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-xs leading-5 text-muted-foreground">As opções de notificações exibidas estão nos padrões atuais do sistema. Ainda não há registro de uma alteração explícita dessas preferências nesta conta.</p>}{!prefsLoading && !prefsError && !prefs?.retention_choice_at && <p role="status" className="rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-xs leading-5 text-muted-foreground">O reengajamento automático permanece desativado até você ativar esta opção. Esta preferência não substitui consentimento específico para campanhas promocionais.</p>}{[{ icon: Zap, title: "Web Push", description: "Receber alertas em tempo real", checked: !!(prefs?.push_enabled && webPush.isSubscribed), disabled: !webPush.isSupported || !webPush.isReady || prefsLoading || !!prefsError || webPush.isPending || updatePreferences.isPending, change: (v: boolean) => updatePreferences.mutate({ push_enabled: v, togglePushSubscription: true }) }, { icon: Bell, title: "Retention Pulse", description: "Avisos opcionais de reengajamento; não transacionais", checked: !!prefs?.retention_enabled, disabled: prefsLoading || !!prefsError || updatePreferences.isPending, change: (v: boolean) => updatePreferences.mutate({ retention_enabled: v }) }, { icon: Eye, title: "Prova social", description: "Compartilhar atividade de forma anonimizada", checked: socialProof === true, disabled: socialProofLoading || socialProofError || socialProof === undefined || privacy.isPending, change: (v: boolean) => privacy.mutate(v) }].map(item => <div key={item.title} className="flex items-center justify-between gap-4 rounded-2xl border border-glass-border bg-white/[.03] p-4 sm:p-5"><div className="flex items-center gap-3 min-w-0"><div className="w-9 h-9 rounded-xl bg-primary/10 text-primary grid place-items-center shrink-0"><item.icon className="w-4 h-4" /></div><div className="min-w-0"><p className="font-black uppercase text-xs truncate">{item.title}</p><p className="text-[10px] text-muted-foreground truncate">{item.description}</p></div></div><Switch checked={item.checked} disabled={item.disabled} onCheckedChange={item.change} /></div>)}<div className="rounded-2xl border border-glass-border bg-white/[.03] p-4 sm:p-5 space-y-2"><label htmlFor="retention-frequency-cap" className="block text-xs font-black uppercase tracking-wide">Intervalo entre avisos de reengajamento</label><p className="text-xs leading-5 text-muted-foreground">Define o intervalo mínimo em dias entre notificações automáticas de reengajamento. Isso não altera alertas de preço nem mensagens transacionais.</p><select id="retention-frequency-cap" aria-label="Intervalo entre avisos de reengajamento" value={String(prefs?.frequency_cap_days ?? 1)} disabled={prefsLoading || !!prefsError || updatePreferences.isPending} onChange={event => updatePreferences.mutate({ frequency_cap_days: Number(event.target.value) })} className="h-11 w-full rounded-xl border border-border/70 bg-background px-3 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"><option value="1">No mínimo 1 dia</option><option value="3">No mínimo 3 dias</option><option value="7">No mínimo 7 dias</option><option value="14">No mínimo 14 dias</option><option value="30">No mínimo 30 dias</option></select></div><div className="flex items-center justify-between gap-4 rounded-2xl border border-glass-border bg-white/[.03] p-4 sm:p-5"><div className="flex items-center gap-3 min-w-0"><div className="w-9 h-9 shrink-0 rounded-xl bg-primary/10 text-primary grid place-items-center"><Eye className="w-4 h-4"/></div><div><p className="font-black uppercase text-xs">Avisos de atividade na tela</p><p className="text-[10px] text-muted-foreground">Exibir ou ocultar pequenos pop-ups de atividade real neste navegador. Isso não altera a opção Prova social nem o compartilhamento anonimizado.</p></div></div><Switch aria-label="Mostrar avisos de atividade" checked={showActivityNotices} onCheckedChange={value=>{setSocialProofNoticesEnabled(value);setShowActivityNotices(value);}} /></div>{socialProofError && <p role="alert" className="text-xs text-destructive text-center">Não foi possível confirmar a configuração de prova social. O controle ficará indisponível até a leitura ser recuperada.</p>}{socialProof === null && !socialProofLoading && <p role="status" className="text-xs text-muted-foreground text-center">Nenhuma escolha explícita foi registrada. A prova social permanece desativada até você ativá-la.</p>}{prefsError && <p role="alert" className="text-xs text-destructive text-center">Não foi possível carregar suas preferências. Tente novamente antes de alterá-las.</p>}{!webPush.isSupported && <p className="text-[10px] font-bold text-muted-foreground text-center pt-2">Web Push não é suportado neste navegador/dispositivo.</p>}</CardContent></Card>; }
function ReferralPanel({ userId }: { userId: string }) { const getReferralFn = useServerFn(getReferralInfo); const { data: referral, isLoading } = useQuery({ queryKey: ["referral-info", userId], queryFn: () => getReferralFn({ data: {} as never }), enabled: !!userId }); const code = referral?.code || "..."; const link = typeof window !== "undefined" ? `${window.location.origin}/auth?ref=${code}` : ""; const share = async () => { try { if (navigator.share) await navigator.share({ title: "Convite", text: "Entre pelo meu convite.", url: link }); else { await navigator.clipboard.writeText(link); toast.success("Link copiado"); } } catch {} }; return <Card className="rounded-2xl border-border bg-card shadow-sm"><CardHeader className="p-6 sm:p-8"><CardTitle className="flex items-center gap-2 text-xl font-semibold tracking-tight"><Users className="w-6 h-6 text-primary" /> Rede de indicação</CardTitle><CardDescription>Convide pessoas e acompanhe ativações reais.</CardDescription></CardHeader><CardContent className="p-6 sm:p-8 pt-0 space-y-6"><div className="rounded-2xl bg-primary/5 border border-primary/10 p-6 text-center"><p className="text-[10px] font-black uppercase tracking-[.25em] text-primary">Seu código</p><div className="text-3xl sm:text-4xl font-black tracking-widest mt-2">{isLoading ? "..." : code}</div><div className="flex gap-2 mt-5"><Button className="flex-1 rounded-xl font-black uppercase" onClick={share}><Share2 className="w-4 h-4 mr-2" /> Compartilhar</Button><Button variant="outline" className="w-12 rounded-xl" onClick={async () => { await navigator.clipboard.writeText(link); toast.success("Link copiado"); }}><Copy className="w-4 h-4" /></Button></div></div><div className="grid grid-cols-3 gap-2">{[["Convidados", referral?.stats?.invited], ["Registrados", referral?.stats?.registered], ["Ativados", referral?.stats?.activated]].map(([label, value]) => <div key={String(label)} className="rounded-2xl bg-white/[.03] border border-white/5 p-4 text-center"><div className="text-xl font-black">{Number(value || 0)}</div><div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{label}</div></div>)}</div></CardContent></Card>; }
