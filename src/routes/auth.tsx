import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { withConsumerRequestTimeout } from "@/lib/consumer-request-guard";
import { Sparkles, ArrowRight, Mail, Lock, ShieldCheck } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { processReferral } from "@/lib/referral.functions";
import { bindMyPartnerCustomerAcquisition } from "@/lib/rubi-partner-customer-acquisition.functions";
import { z } from "zod";

const authSearchSchema = z.object({
  ref: z.string().optional(),
  campaign_id: z.string().optional(),
  partner_ref: z.string().uuid().optional(),
  returnTo: z.string().optional(),
  audience: z.enum(["consumer", "merchant", "partner"]).optional(),
  signup: z.enum(["1"]).optional(),
});

const safeInternalReturn = (value?: string) => {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  const candidate = new URL(value, window.location.origin);
  if (candidate.origin !== window.location.origin || ["/auth", "/register", "/onboarding"].includes(candidate.pathname)) return null;
  return candidate.pathname + candidate.search + candidate.hash;
};

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — Motor de Descoberta de Ofertas" },
      { name: "description", content: "Acesse sua conta para receber ofertas personalizadas, alertas de preço e recomendações inteligentes." },
      { property: "og:title", content: "Entrar — Motor de Descoberta de Ofertas" },
      { property: "og:description", content: "Acesse sua conta para receber ofertas personalizadas, alertas de preço e recomendações inteligentes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (search) => authSearchSchema.parse(search),
  component: LoginPage,
});

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const search = useSearch({ from: '/auth' });
  const isConsumerJourney = (search.audience ?? "consumer") === "consumer";
  const trackReferral = useServerFn(processReferral);
  const bindPartnerAcquisition = useServerFn(bindMyPartnerCustomerAcquisition);
  const handleGoogleLogin = async () => {
  setIsLoading(true);
  try {
    const callback = new URL("/auth", window.location.origin);
    callback.searchParams.set("audience", search.audience ?? "consumer");
    const safeReturn = safeInternalReturn(search.returnTo);
    if (safeReturn) callback.searchParams.set("returnTo", safeReturn);
    if (search.partner_ref) callback.searchParams.set("partner_ref", search.partner_ref);
    if (search.ref) callback.searchParams.set("ref", search.ref);
    if (search.campaign_id) callback.searchParams.set("campaign_id", search.campaign_id);
    const { error } = await withConsumerRequestTimeout(
      supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: callback.toString() },
      }),
      "O acesso com Google demorou para responder. Tente novamente.",
    );
    if (error) throw error;
  } catch (error: any) {
    toast.error(error.message || "Não foi possível iniciar o acesso com Google.");
    setIsLoading(false);
  }
  };

  // Email-confirmation and OAuth callbacks also serve ordinary consumers;
  // partner_ref is optional and only controls the separate acquisition binding.
  useEffect(() => {
    if (!search.partner_ref && !search.ref && !search.returnTo && !search.audience) return;
    let active = true;
    void withConsumerRequestTimeout(supabase.auth.getSession(), "A verificação da sessão demorou para responder.")
      .then(async ({ data, error }) => {
      const session = data.session;
      if (!active || error || !session?.access_token || !session.user?.id) return;
      if (search.partner_ref) {
        try {
          const acquisition = await bindPartnerAcquisition({
            data: { accessToken: session.access_token, code: search.partner_ref },
          });
          if (acquisition.bound && acquisition.status === "bound") {
            toast.success("Convite de parceiro reconhecido. Bem-vindo à Hub Eagles.");
          }
        } catch (err) {
          console.error("Partner acquisition confirmation binding failed:", err);
          toast.warning("Sua conta foi acessada, mas não foi possível registrar a origem do convite.");
        }
      }
      // Consumer-to-consumer referrals must also be processed after OAuth and
      // email-confirmation callbacks, not only after password login. The
      // database's unique invited-user index makes retries/callback re-entry safe.
      if (search.ref) {
        try {
          await trackReferral({
            data: {
              code: search.ref,
              invitedUserId: session.user.id,
              campaignId: search.campaign_id ?? null,
            },
          });
        } catch (err) {
          console.error("Referral callback processing failed:", err);
        }
      }
      if (!active) return;
      const safeReturn = safeInternalReturn(search.returnTo);
      if (search.audience === "consumer") {
        const { data: consumerProfile, error: profileError } = await withConsumerRequestTimeout(
          (async () => await (supabase as any)
            .from("commercial_profiles" as any)
            .select("id")
            .eq("user_id", session.user.id)
            .eq("audience", "consumer")
            .maybeSingle())(),
          "A confirmação do seu perfil demorou para responder.",
        );
        if (!active) return;
        if (!profileError && consumerProfile) {
          await navigate({ to: safeReturn ?? "/feed", replace: true });
        } else {
          await navigate({ to: "/onboarding", search: { audience: "consumer", returnTo: safeReturn ?? undefined }, replace: true });
        }
      } else if (search.audience) {
        await navigate({ to: "/onboarding", search: { audience: search.audience, returnTo: safeReturn ?? undefined }, replace: true });
      } else if (safeReturn) {
        await navigate({ to: safeReturn, replace: true });
      }
      })
      .catch(() => { if (active) toast.error("Não foi possível verificar sua sessão. Tente novamente."); });
    return () => { active = false; };
  }, [search.partner_ref, search.ref, search.campaign_id, search.returnTo, search.audience, bindPartnerAcquisition, trackReferral, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const { data, error } = await withConsumerRequestTimeout(
        supabase.auth.signInWithPassword({ email, password }),
        "O acesso demorou para responder. Tente novamente.",
      );

      if (error) throw error;
      
      // Bind partner first-touch after password authentication; callback sessions
      // are handled by the initial-session effect above.
      if (search.partner_ref && data.user && data.session?.access_token) {
        try {
          const acquisition = await bindPartnerAcquisition({
            data: { accessToken: data.session.access_token, code: search.partner_ref },
          });
          if (acquisition.bound && acquisition.status === "bound") {
            toast.success("Convite de parceiro reconhecido. Bem-vindo à Hub Eagles.");
          }
        } catch (err) {
          console.error("Partner acquisition binding failed:", err);
          toast.warning("Sua conta foi acessada, mas não foi possível registrar a origem do convite. Você pode continuar usando o app.");
        }
      }

      // Consumer-to-consumer referral tracking remains independent.
      if (search.ref && data.user) {
        console.log('Processing referral code:', search.ref);
        try {
          await trackReferral({ 
            data: { 
              code: search.ref, 
              invitedUserId: data.user.id,
              campaignId: search.campaign_id ?? null
            } 
          });
        } catch (err) {
          console.error('Referral tracking error:', err);
        }
      }

      toast.success("Login realizado com sucesso. Acessando sistema...");
      const safeReturn = safeInternalReturn(search.returnTo);
      // A generic login without an explicit destination is consumer-first.
      // If a safe deep link exists, preserve it exactly as the previous flow did.
      if ((search.audience === "consumer" || (!search.audience && !safeReturn)) && data.user) {
        const { data: consumerProfile, error: profileError } = await withConsumerRequestTimeout(
          (async () => await supabase
            .from("commercial_profiles" as any)
            .select("id")
            .eq("user_id", data.user.id)
            .eq("audience", "consumer")
            .maybeSingle())(),
          "A confirmação do seu perfil demorou para responder.",
        );
        if (!profileError && consumerProfile) {
          await navigate({ to: safeReturn ?? "/feed", replace: true });
        } else {
          await navigate({ to: "/onboarding", search: { audience: "consumer", returnTo: safeReturn ?? undefined }, replace: true });
        }
      } else if (search.audience) {
        await navigate({ to: "/onboarding", search: { audience: search.audience, returnTo: safeReturn ?? undefined }, replace: true });
      } else if (safeReturn) {
        await navigate({ to: safeReturn, replace: true });
      } else {
        await navigate({ to: "/onboarding", search: { audience: "consumer", returnTo: undefined }, replace: true });
      }
    } catch (error: any) {
      toast.error(error.message || "Falha na autenticação. Verifique suas credenciais.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-32 relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] aspect-square bg-primary/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] aspect-square bg-blue-600/10 rounded-full blur-[130px]" />
      </div>

      <Card className="w-full max-w-md border-glass-border bg-glass backdrop-blur-xl rounded-[2.5rem] shadow-2xl z-10 overflow-hidden">
        <CardHeader className="pt-12 pb-8 px-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-2xl shadow-primary/30 mx-auto mb-2">
            <ShieldCheck size={32} />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-3xl font-black tracking-tight">{isConsumerJourney ? "Entre na sua conta RUBI" : "Verificação de Identidade"}</CardTitle>
            <CardDescription className="font-bold text-xs uppercase tracking-[0.2em] text-muted-foreground/60">
              {isConsumerJourney ? "Continue sua jornada de descoberta" : "Acesse o motor de descoberta"}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-10 pb-12">
          {search.partner_ref && <div className="mb-5 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm leading-6">Você acessou por um convite de parceiro da Hub Eagles. Se esta conta ainda não tiver uma origem de aquisição, o convite poderá ficar vinculado por até 90 dias para compras elegíveis. Isso não altera preços nem garante comissão ou desconto.</div>}
          {search.signup === "1" && <div role="status" className="mb-5 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm leading-6"><strong>Falta só confirmar seu e-mail.</strong><p className="mt-1">Abra a mensagem enviada pela RUBI Eagles. Depois, volte aqui e entre com o mesmo e-mail e senha para concluir seu perfil de consumidor final.</p></div>}
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">{isConsumerJourney ? "Seu e-mail" : "Protocolo: E-mail"}</Label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  type="email"
                  inputMode="email"
                  placeholder={isConsumerJourney ? "voce@email.com" : "operator@system.io"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-14 pl-12 rounded-2xl bg-white/5 border-glass-border focus:ring-primary/20 font-medium min-h-touch"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1">{isConsumerJourney ? "Sua senha" : "Cifra: Senha"}</Label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-14 pl-12 rounded-2xl bg-white/5 border-glass-border focus:ring-primary/20 font-medium min-h-touch"
                  required
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-16 rounded-2xl text-lg font-black italic uppercase tracking-tight group shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] min-h-[44px]"

              disabled={isLoading}
              aria-busy={isLoading}
            >
              {isLoading ? "Autenticando..." : (
                <>
                  {isConsumerJourney ? "Entrar na RUBI" : "Engajar Sistema"}
                  <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </form>

          <Button type="button" variant="outline" className="mt-4 h-12 w-full rounded-2xl font-semibold" onClick={() => void handleGoogleLogin()} disabled={isLoading}>
            <span aria-hidden="true" className="mr-3 text-lg font-black">G</span>
            Continuar com Google
          </Button>

          <div className="mt-4 text-center">
            <Link to="/reset-password" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors inline-flex items-center justify-center min-h-[44px] px-2">
              Esqueci minha senha
            </Link>
          </div>

          <div className="mt-4 pt-8 border-t border-glass-border text-center space-y-4">
            <p className="text-sm text-muted-foreground font-medium">
              {isConsumerJourney ? "Ainda não tem conta?" : "Novo operador?"}{" "}
              <Link to="/register" search={{ ref: search.ref, campaign_id: search.campaign_id, partner_ref: search.partner_ref, returnTo: search.returnTo, audience: search.audience }} className="text-primary font-black uppercase tracking-tighter italic hover:underline">
                {isConsumerJourney ? "Criar conta gratuita" : "Criar Identidade"}
              </Link>
            </p>
            <div className="flex items-center justify-center gap-2 text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground/30">
              <Sparkles className="w-3 h-3" />
              Protocolo de Segurança Ativo
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
