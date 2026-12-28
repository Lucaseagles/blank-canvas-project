import { useEffect, useRef, useState } from "react";
import { RubiStoreActivityProof } from "@/components/store/RubiStoreActivityProof";
import { RubiEditorialDeadline } from "@/components/store/RubiEditorialDeadline";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Gift, Heart, ShoppingBag, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { getRubiRelatedProducts, getRubiCheckoutReadiness } from "@/lib/rubi-precheckout.functions";
import { markRubiPartnerPrecheckoutViewed } from "@/lib/rubi-partner-precheckout-stage.functions";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { RUBI_EVENT, trackRubiEvent } from "@/lib/rubi-event-taxonomy";
import { RubiPostSignupActivation } from "@/components/store/RubiPostSignupActivation";
import { currentRubiOrganicAttribution } from "@/lib/rubi-organic-campaigns";
import { getRubiEditorialSection } from "@/lib/rubi-editorial-context";

type Product = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  category: string | null;
  retail_price: number;
};

type Props = {
  product: Product;
  returnTo: string;
  partnerCode?: string;
  visitToken?: string;
  publicationId?: string;
  origin: "store" | "partner";
};

const brl = (value: number) => Number(value).toLocaleString("pt-BR", {
  style: "currency", currency: "BRL",
});

export function RubiPreCheckout({ product, returnTo, partnerCode, visitToken, publicationId, origin }: Props) {
  const markViewed = useServerFn(markRubiPartnerPrecheckoutViewed);
  const getRelated = useServerFn(getRubiRelatedProducts);
  const getReadiness = useServerFn(getRubiCheckoutReadiness);
  useEffect(() => {
    if (origin !== "partner" || !partnerCode || !visitToken) return;
    // Only mark a rendered precheckout for a previously validated URL-tagged
    // visit. The server rechecks the link, product, grant and token atomically.
    void markViewed({data:{
      partnerCode,productId:product.id,visitToken,
      ...(publicationId?{publicationId}:{})
    }}).catch(() => undefined);
  }, [origin,partnerCode,visitToken,publicationId,product.id,markViewed]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutTrackingWarning, setCheckoutTrackingWarning] = useState(false);
  const [inviteEligible, setInviteEligible] = useState(false);
  const [authenticatedUserId, setAuthenticatedUserId] = useState<string | null>(null);
  const [returnAttempt, setReturnAttempt] = useState<{ id: string; origin: "store" | "partner" } | null>(null);
  const [declarationSubmitting, setDeclarationSubmitting] = useState(false);
  const [declarationSubmitted, setDeclarationSubmitted] = useState(false);
  const [declarationError, setDeclarationError] = useState<string | null>(null);
  const exitRecorded = useRef(false);

  // Observe one pre-checkout exposure and a best-effort page exit. An exit
  // signal is not proof of abandonment; page lifecycle events are imperfect.
  useEffect(() => {
    const journeyKey = `rubi_precheckout_viewed:${product.id}:${partnerCode || "direct"}`;
    let shouldRecord = true;
    let journeyVisitNumber: number | null = null;
    try {
      if (window.sessionStorage.getItem(journeyKey) === "1") shouldRecord = false;
      else {
        window.sessionStorage.setItem(journeyKey, "1");
        // The counter is a browser-local journey ordinal, not a person-level
        // identity claim. The durable analytics row remains the source of truth.
        const countKey = `rubi_precheckout_visit_count:${product.id}:${partnerCode || "direct"}`;
        const previous = Number(window.localStorage.getItem(countKey) || "0");
        journeyVisitNumber = Number.isSafeInteger(previous) && previous >= 0 ? previous + 1 : 1;
        window.localStorage.setItem(countKey, String(journeyVisitNumber));
      }
    } catch {
      // Analytics remains best-effort when browser storage is unavailable.
    }
    if (shouldRecord) {
      void trackRubiEvent(RUBI_EVENT.PRECHECKOUT_VIEWED, {
        product_id: product.id,
        origin,
        referral_link_code: partnerCode ?? null,
        referral_context_present: Boolean(partnerCode),
        journey_visit_number: journeyVisitNumber,
        visit_number_scope: "this_browser_product_referral_context",
      }, { productId: product.id, source: origin === "partner" ? "rubi_partner" : "rubi_store" });
    }

    const recordExit = (signal: "pagehide" | "visibility_hidden") => {
      if (exitRecorded.current) return;
      exitRecorded.current = true;
      void trackRubiEvent(RUBI_EVENT.PRECHECKOUT_EXIT_OBSERVED, {
        product_id: product.id,
        origin,
        exit_signal: signal,
        referral_context_present: Boolean(partnerCode),
      }, { productId: product.id, source: origin === "partner" ? "rubi_partner" : "rubi_store" });
    };
    const onPageHide = () => recordExit("pagehide");
    const onVisibility = () => {
      if (document.visibilityState === "hidden") recordExit("visibility_hidden");
    };
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [product.id, partnerCode, origin]);

  // This marker records only that the browser returned to the RUBI page after
  // an outbound attempt. It is not a provider callback, order, or payment proof.
  useEffect(() => {
    const key = "rubi_checkout_attempts_v1";
    const ttlMs = 30 * 24 * 60 * 60 * 1000;
    try {
      const now = Date.now();
      const raw = window.localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      const attempts = Array.isArray(parsed) ? parsed.filter((item: any) =>
        item && typeof item.id === "string" && typeof item.productId === "string" &&
        typeof item.startedAt === "number" && now - item.startedAt <= ttlMs &&
        now >= item.startedAt
      ) : [];
      // A plain product-page return carries no provider correlation token.
      // If multiple attempts for this product are pending, choosing the newest
      // could misattribute a return to another partner/context. Observe only
      // when exactly one candidate exists; otherwise preserve all attempts.
      const candidates = attempts.filter((item: any) =>
        item.productId === product.id && item.serverIntentRecorded === true && !item.returnObservedAt
      );
      if (candidates.length !== 1) {
        const returned = attempts.filter((item: any) =>
          item.productId === product.id && item.serverIntentRecorded === true && typeof item.returnObservedAt === "number" &&
          now - item.returnObservedAt <= ttlMs && item.returnObservedAt <= now
        );
        if (returned.length === 1) {
          const prior = returned[0];
          setReturnAttempt({ id: prior.id, origin: prior.origin === "partner" ? "partner" : "store" });
        }
        window.localStorage.setItem(key, JSON.stringify(attempts.slice(-50)));
        return;
      }
      const attempt = candidates[0];
      setReturnAttempt({ id: attempt.id, origin: attempt.origin === "partner" ? "partner" : "store" });
      attempt.returnObservedAt = now;
      window.localStorage.setItem(key, JSON.stringify(attempts.slice(-50)));
      void trackRubiEvent(RUBI_EVENT.CHECKOUT_RETURN_OBSERVED, {
        product_id: product.id,
        journey_attempt_id: attempt.id,
        outbound_started_at: new Date(attempt.startedAt).toISOString(),
        return_observed_at: new Date(now).toISOString(),
        origin: attempt.origin === "partner" ? "partner" : "store",
        referral_link_code: typeof attempt.partnerCode === "string" ? attempt.partnerCode : null,
        referral_context_present: attempt.partnerContext === true,
        evidence_type: "same_browser_persistent_return_marker",
        payment_status: "unknown",
      }, { productId: product.id, source: attempt.origin === "partner" ? "rubi_partner" : "rubi_store" });
    } catch {
      // Malformed or unavailable browser storage is ignored safely.
    }
  }, [product.id]);

  const related = useQuery({
    queryKey: ["rubi-precheckout-related", product.id],
    queryFn: () => getRelated({ data: { productId: product.id } }),
    retry: false,
  });
  const readiness = useQuery({
    queryKey: ["rubi-precheckout-readiness", product.id, partnerCode || ""],
    queryFn: () => getReadiness({ data: { productId: product.id, ...(partnerCode ? { partnerCode } : {}) } }),
    retry: false,
    staleTime: 15_000,
  });

  useEffect(() => {
    let canceled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    void supabase.auth.getUser().then(({ data, error }) => {
      if (canceled || error) return;
      setAuthenticatedUserId(data.user?.id ?? null);
      if (data.user) return;
      setInviteEligible(true);
      try {
        if (window.sessionStorage.getItem("rubi_precheckout_invite_seen") === "1") return;
        window.sessionStorage.setItem("rubi_precheckout_invite_seen", "1");
      } catch {
        // Browser storage may be unavailable; the invitation must remain optional.
      }
      timer = setTimeout(() => {
        if (!canceled) {
          setInviteOpen(true);
          void trackEvent("RUBI_SIGNUP_INVITE_SHOWN", {
            product_id: product.id,
            origin,
            triggered_by: "anonymous_precheckout",
          }, { productId: product.id, source: origin === "partner" ? "rubi_partner" : "rubi_store" });
        }
      }, 3500);
    }).catch(() => undefined);
    return () => {
      canceled = true;
      if (timer) clearTimeout(timer);
    };
  }, [product.id, origin]);

  const trackInviteAction = (action: string) => {
    void trackEvent("RUBI_SIGNUP_INVITE_ACTION", {
      product_id: product.id, origin, action,
    }, { productId: product.id, source: origin === "partner" ? "rubi_partner" : "rubi_store" });
  };

  const submitPurchaseDeclaration = async () => {
    if (!returnAttempt || !authenticatedUserId || declarationSubmitting || declarationSubmitted) return;
    setDeclarationSubmitting(true);
    setDeclarationError(null);
    try {
      const { data, error } = await (supabase as any).rpc("rubi_submit_consumer_purchase_declaration", {
        p_product_id: product.id,
        p_journey_attempt_id: returnAttempt.id,
        p_origin: returnAttempt.origin,
      });
      if (error) throw error;
      const declarationResult = data as { recorded?: boolean; duplicate?: boolean } | null;
      if (declarationResult?.recorded === true || declarationResult?.duplicate === true) {
        setDeclarationSubmitted(true);
      }
    } catch (error) {
      console.error("Unable to submit RUBI purchase declaration:", error);
      setDeclarationError("Não foi possível registrar sua declaração agora. Tente novamente em instantes; isso não altera nem confirma o pagamento no fornecedor.");
    } finally {
      setDeclarationSubmitting(false);
    }
  };

  const checkout = readiness.data;
  const ready = checkout?.ready === true;
  const continueToSupplier = async () => {
    if (!checkout?.ready || redirecting) return;
    setRedirecting(true);
    setCheckoutError(null);
    setCheckoutTrackingWarning(false);
    try {
      // Never trust the cached availability: an owner can disable a product,
      // revoke a supplier or replace an approved URL while this page is open.
      const latest = await getReadiness({
        data: { productId: product.id, ...(partnerCode ? { partnerCode } : {}) },
      });
      if (!latest.ready) {
        setRedirecting(false);
        void readiness.refetch();
        return;
      }
      const url = new URL(latest.destination);
      if (url.protocol !== "https:") throw new Error("Destino inseguro.");
      // Editorial campaign context applies only to a direct Store visit.
      // Partner referral attribution always stays with its verified code.
      const organic = origin === "store" ? currentRubiOrganicAttribution(product.id) : null;
      let serverAttemptId: string | null = null;
      try {
        const { data, error } = await (supabase as any).rpc("rubi_record_checkout_intent", {
          p_product_id: product.id,
          p_origin: origin,
        });
        if (!error && typeof data === "string") serverAttemptId = data;
        else setCheckoutTrackingWarning(true);
      } catch {
        setCheckoutTrackingWarning(true);
        // Checkout remains available; without a server intent, no declaration
        // can be offered or accepted after the browser returns.
      }
      const attemptId = serverAttemptId ?? crypto.randomUUID();
      const eventOptions = {
        productId: product.id,
        source: origin === "partner" ? "rubi_partner" : organic?.source ?? "rubi_store",
      };
      // Await the intent event before navigation, but never block a valid
      // checkout if telemetry is unavailable.
      try {
        await trackRubiEvent(RUBI_EVENT.CHECKOUT_CTA_CLICKED, {
          product_id: product.id,
          origin,
          journey_attempt_id: attemptId,
          referral_link_code: partnerCode ?? null,
          referral_context_present: Boolean(partnerCode),
          editorial_section_id: origin === "store" ? getRubiEditorialSection(product.id) : null,
        }, eventOptions);
        await trackRubiEvent(RUBI_EVENT.CHECKOUT_REDIRECT_STARTED, {
          product_id: product.id,
          origin,
          journey_attempt_id: attemptId,
          referral_link_code: partnerCode ?? null,
          referral_context_present: Boolean(partnerCode),
          utm_medium: organic ? "organic_social" : null,
          utm_campaign: organic?.campaign ?? null,
          editorial_section_id: origin === "store" ? getRubiEditorialSection(product.id) : null,
          destination_host: url.hostname,
          payment_status: "unknown",
        }, eventOptions);
      } catch {
        // A telemetry outage must never prevent a freshly authorized purchase.
      }
      try {
        const attemptKey = "rubi_checkout_attempts_v1";
        const now = Date.now();
        const existingRaw = window.localStorage.getItem(attemptKey);
        const existing = existingRaw ? JSON.parse(existingRaw) : [];
        const attempts = Array.isArray(existing) ? existing.filter((item: any) =>
          item && typeof item.id === "string" && typeof item.startedAt === "number" &&
          now - item.startedAt <= 30 * 24 * 60 * 60 * 1000 && now >= item.startedAt
        ) : [];
        attempts.push({
          id: attemptId,
          productId: product.id,
          startedAt: now,
          origin,
          partnerContext: Boolean(partnerCode),
          partnerCode: partnerCode ?? null,
          returnObservedAt: null,
          serverIntentRecorded: serverAttemptId !== null,
        });
        // Keep a bounded history for multiple products/attempts in this browser.
        window.localStorage.setItem(attemptKey, JSON.stringify(attempts.slice(-50)));
      } catch {
        // Return observation is best-effort; checkout remains available.
      }
      window.location.assign(url.toString());
    } catch {
      setCheckoutError("Não foi possível abrir o pagamento seguro. Tente novamente.");
      setRedirecting(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="relative overflow-hidden rounded-[2rem] border border-[#8db9ed]/25 bg-gradient-to-br from-[#071a33] via-[#0d2d55] to-[#12477d] p-6 text-white shadow-xl shadow-[#071a33]/10 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-[#75baff]/15 blur-3xl" />
        <div className="relative max-w-2xl space-y-3">
          <p className="text-[10px] font-black uppercase tracking-[.24em] text-[#a9d5ff]">RUBI EAGLES · JORNADA DE COMPRA</p>
          <h2 className="text-2xl font-black leading-tight sm:text-3xl">Sua escolha, com clareza em cada etapa.</h2>
          <p className="max-w-xl text-sm leading-6 text-blue-100/90">Revise as informações disponíveis aqui. Depois, você seguirá para o ambiente oficial do fornecedor para confirmar as condições e concluir o pagamento.</p>
          <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold text-white/90">
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5">Transparência na oferta</span>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5">Cadastro não obrigatório</span>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5">Pagamento no fornecedor</span>
          </div>
        </div>
      </header>
      <RubiPostSignupActivation returnTo={returnTo} />
      <RubiStoreActivityProof productId={product.id} compact />
      <RubiEditorialDeadline productId={product.id} />
      <article aria-label="Revisão do produto selecionado" className="overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-lg shadow-[#0b2b50]/5 lg:grid lg:grid-cols-2">
        <div className="relative flex min-h-72 items-center justify-center bg-gradient-to-br from-[#eaf4ff] via-[#f7fbff] to-[#dcecff] p-4 dark:from-[#10243b] dark:via-[#142d49] dark:to-[#0b1b30]">
          {product.image_url ? (
            <img src={product.image_url} alt={product.title} className="h-full max-h-[520px] w-full object-contain drop-shadow-xl" />
          ) : (
            <ShoppingBag aria-hidden="true" className="h-20 w-20 text-muted-foreground" />
          )}
        </div>
        <div className="flex flex-col justify-between gap-6 p-6 md:p-9 lg:p-10">
          <div className="space-y-4">
            <p className="inline-flex w-fit items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.18em] text-primary">
              {origin === "partner" ? "Indicação RUBI Partners" : "Seleção oficial RUBI Store"}
            </p>
            <h1 className="text-3xl font-black tracking-tight md:text-4xl">{product.title}</h1>
            <p className="text-sm text-muted-foreground">
              Confira os detalhes do produto antes de prosseguir. Você também pode explorar opções relacionadas da nossa loja.
            </p>
            {product.description && <p className="whitespace-pre-line text-sm leading-relaxed">{product.description}</p>}
            <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-muted-foreground">Preço informado no catálogo RUBI</p><p className="mt-1 text-3xl font-black tracking-tight text-foreground">{brl(product.retail_price)}</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">O fornecedor confirma o valor final, disponibilidade, frete e condições antes do pagamento.</p></div>
          </div>
          <section aria-labelledby="rubi-precheckout-heading" className="space-y-4 rounded-2xl border border-[#8db9ed]/40 bg-gradient-to-br from-[#edf6ff] to-[#f8fbff] p-5 shadow-inner dark:from-[#102943] dark:to-[#0c1e33] sm:p-6">
            <h2 id="rubi-precheckout-heading" className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck aria-hidden="true" className="h-5 w-5 text-primary" />
              Pré-compra RUBI · Pagamento no fornecedor
            </h2>
            <p className="text-sm text-muted-foreground">
              Esta é uma etapa de revisão antes da compra, não é o checkout. A RUBI não solicita nem armazena dados do seu cartão nesta página.
              Você pode continuar sem criar uma conta RUBI.
            </p>
            <div aria-labelledby="rubi-before-leaving-heading" className="space-y-2 rounded-xl border bg-background/70 p-4">
              <h3 id="rubi-before-leaving-heading" className="text-sm font-bold">O que conferir antes de finalizar</h3>
              <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                <li><strong className="text-foreground">Produto:</strong> confira nome, imagem e descrição apresentados nesta página.</li>
                <li><strong className="text-foreground">Preço:</strong> {brl(product.retail_price)} é o preço informado no catálogo RUBI; o fornecedor confirma o preço e a disponibilidade finais no checkout.</li>
                <li><strong className="text-foreground">Vendedor e entrega:</strong> confira a identificação do vendedor, estoque, frete, prazo, cupons e condições de entrega diretamente no checkout oficial antes de pagar.</li>
                <li><strong className="text-foreground">Pagamento:</strong> informe dados de pagamento somente na página oficial do fornecedor, depois de conferir o endereço seguro.</li>
              </ul>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Ao continuar, você sairá da RUBI e abrirá o checkout autorizado do fornecedor. A RUBI pode registrar a saída e, quando observável, seu retorno ao navegador; não recebe automaticamente a confirmação de pedido ou pagamento por esse registro.
            </p>
            {checkoutError && <p role="alert" className="text-xs text-destructive">{checkoutError}</p>}
            {checkoutTrackingWarning && <p role="status" className="text-xs text-muted-foreground">O checkout pode continuar, mas não conseguimos registrar esta tentativa para acompanhamento no RUBI. A compra e o pagamento continuam sendo tratados pelo fornecedor.</p>}
            {readiness.isLoading && <p role="status" aria-live="polite" className="text-xs text-muted-foreground">Verificando disponibilidade do checkout...</p>}
            {readiness.isError && <p role="alert" className="text-xs text-destructive">Não foi possível verificar o checkout. Tente novamente.</p>}
            <Button className="h-14 w-full rounded-xl bg-[#1769c2] text-sm font-black text-white shadow-lg shadow-[#1769c2]/20 transition hover:bg-[#1259a7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8db9ed] focus-visible:ring-offset-2" aria-busy={redirecting} disabled={!ready || redirecting} onClick={() => void continueToSupplier()}>
              {redirecting ? "Abrindo checkout..." : ready ? "Continuar para finalizar no fornecedor" : "Checkout ainda não disponível"}
              {ready && !redirecting && <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />}
            </Button>
            {!ready && !readiness.isLoading && !readiness.isError && (
              <p className="text-xs text-muted-foreground">{checkout?.ready === false ? checkout.reason : "Compra indisponível no momento."}</p>
            )}
            {readiness.isError && <Button variant="outline" size="sm" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2" onClick={() => void readiness.refetch()}>Tentar verificar novamente</Button>}
            <p className="text-xs text-muted-foreground">
              Ver o produto, clicar para sair ou retornar ao RUBI não confirma pedido, pagamento, comissão ou entrega. Uma declaração voluntária de compra também aguarda conciliação externa.
            </p>
          </section>
        </div>
      </article>

      {returnAttempt && <section aria-label="Declaração de compra" className="space-y-3 rounded-2xl border border-primary/20 bg-primary/5 p-5">
        <div className="space-y-1">
          <h2 className="text-lg font-bold">Você retornou a esta página depois de iniciar o checkout?</h2>
          <p className="text-sm text-muted-foreground">A RUBI encontrou uma tentativa anterior deste produto neste navegador. Se você realizou a compra, pode informar à RUBI para acompanhar a conciliação. Esse retorno observado não comprova que o fornecedor concluiu a compra; a declaração também não confirma pagamento.</p>
        </div>
        {declarationSubmitted ? (
          <p role="status" className="text-sm font-black tracking-tight">Declaração registrada — aguardando conciliação externa.</p>
        ) : authenticatedUserId ? (
          <>
          {declarationError && <p role="alert" className="text-sm text-destructive">{declarationError}</p>}
          <Button type="button" variant="outline" disabled={declarationSubmitting} onClick={() => void submitPurchaseDeclaration()}>
            {declarationSubmitting ? "Registrando declaração..." : "Sim, quero informar minha compra"}
          </Button>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Entre na sua conta para registrar uma declaração vinculada ao seu histórico. Você também pode continuar navegando sem declarar.</p>
        )}
      </section>}
      <section aria-label="Descubra a RUBI" className="grid gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:grid-cols-[auto_1fr] sm:items-center">
        <Heart aria-hidden="true" className="h-8 w-8 text-primary" />
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Gostou desta seleção? Descubra mais na RUBI</h2>
          <p className="text-sm text-muted-foreground">
            Um cadastro gratuito pode ajudar você a acompanhar ofertas e encontrar produtos do seu interesse.
            Ele é opcional e não é necessário para ver os produtos.
          </p>
          <div className="flex flex-wrap gap-2">
            {inviteEligible && <Button type="button" variant="outline" size="sm" onClick={() => { trackInviteAction("open_from_store_block"); setInviteOpen(true); }}>Conhecer vantagens da conta</Button>}
            <Button asChild variant="outline" size="sm"><Link to="/hub-shop">Explorar RUBI Store</Link></Button>
          </div>
        </div>
      </section>

      <section aria-label="Produtos relacionados da RUBI Store" className="space-y-4">
        <header className="space-y-1">
          <h2 className="text-2xl font-bold">Outras opções que podem interessar</h2>
          <p className="text-sm text-muted-foreground">Produtos publicados da nossa loja, selecionados por categoria quando disponível. Cada produto tem preço próprio.</p>
        </header>
        {related.isLoading && <p role="status">Buscando mais produtos...</p>}
        {related.isError && <p role="alert">Não foi possível carregar outras sugestões.</p>}
        {related.data && related.data.length === 0 && <p className="text-sm text-muted-foreground">Ainda não há produtos relacionados disponíveis.</p>}
        {related.data && related.data.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.data.map(item => (
              <article key={item.id} className="flex flex-col overflow-hidden rounded-2xl border bg-card">
                <div className="flex aspect-[4/3] items-center justify-center bg-muted/30">
                  {item.image_url ? <img src={item.image_url} alt={item.title} loading="lazy" className="h-full w-full object-contain" /> : <Gift aria-hidden="true" className="h-10 w-10 text-muted-foreground" />}
                </div>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <p className="text-xs text-primary">{item.category || "Seleção RUBI"}</p>
                  <h3 className="flex-1 font-semibold">{item.title}</h3>
                  <p className="font-black">{brl(item.retail_price)}</p>
                  <Button asChild size="sm" variant="outline">
                    <Link to="/hub-product/$productId" params={{ productId: item.id }}>Conhecer este produto</Link>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
        {partnerCode && (
          <p className="text-xs text-muted-foreground">
            Seu link de parceiro se refere ao produto principal. Outros produtos têm jornadas próprias; comissões dependem de indicação autorizada e venda confirmada.
          </p>
        )}
      </section>

      <Dialog open={inviteOpen} onOpenChange={(open) => { if (!open && inviteOpen) trackInviteAction("dismiss"); setInviteOpen(open); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Heart aria-hidden="true" className="h-5 w-5 text-primary" /> Sua experiência RUBI começa aqui
            </DialogTitle>
            <DialogDescription>
              Crie gratuitamente seu espaço para descobrir ofertas com mais organização e receber uma experiência cada vez mais alinhada ao que você procura. Leva poucos passos e você pode voltar a esta oferta.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 rounded-xl border p-4 text-sm">
            <div className="flex gap-3"><Heart aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><p><strong>Guarde o que chamou sua atenção.</strong><br /><span className="text-muted-foreground">Salve produtos favoritos para encontrá-los novamente.</span></p></div>
            <div className="flex gap-3"><ShoppingBag aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><p><strong>Descubra do seu jeito.</strong><br /><span className="text-muted-foreground">Escolha categorias de interesse e explore recomendações, vídeos e ofertas relacionadas.</span></p></div>
            <div className="flex gap-3"><ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><p><strong>Tenha sua jornada organizada.</strong><br /><span className="text-muted-foreground">Acesse seu perfil e acompanhe os recursos disponíveis sem precisar recomeçar sua descoberta.</span></p></div>
          </div>
          <p className="text-xs leading-5 text-muted-foreground">A conta é opcional. Você pode seguir para a compra sem se cadastrar; pagamento, frete e entrega continuam sendo confirmados no checkout oficial do fornecedor.</p>
          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button asChild className="h-12 w-full rounded-xl bg-[#1769c2] font-black text-white hover:bg-[#1259a7]">
              <Link to="/register" onClick={() => trackInviteAction("start_consumer_signup")} search={{ returnTo, audience: "consumer", ref: undefined, campaign_id: undefined, partner_ref: origin === "partner" ? partnerCode : undefined }}>
                Criar conta grátis e voltar à oferta
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-11 w-full rounded-xl">
              <Link to="/auth" onClick={() => trackInviteAction("existing_consumer_login")} search={{ returnTo, audience: "consumer", ref: undefined, campaign_id: undefined, partner_ref: origin === "partner" ? partnerCode : undefined }}>
                Já tenho conta — entrar
              </Link>
            </Button>
            <Button className="h-11 w-full" variant="ghost" onClick={() => { trackInviteAction("continue_without_signup"); setInviteOpen(false); }}>Continuar sem cadastro</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
