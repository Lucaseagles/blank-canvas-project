import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { getPersonalizedFeed } from "@/lib/personalization.functions";
import { ProductCard } from "@/components/product/ProductCard";
import { useServerFn } from "@tanstack/react-start";
import { RubiConsumerExperienceHero } from "@/components/store/RubiConsumerExperienceHero";
import { ConsumerDemoShelf } from "@/components/store/ConsumerDemoShelf";
import { RubiStorefrontEntry } from "@/components/store/RubiStorefrontEntry";
import { RubiConversionGuide } from "@/components/growth/RubiConversionGuide";
import { RubiApprovedMovementShelf } from "@/components/store/RubiApprovedMovementShelf";
import { RubiAffiliateMiniInvite } from "@/components/profile/RubiAffiliateMiniInvite";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useRef, useState } from "react";
import { createRubiFeedRequestCoordinator } from "@/lib/rubi-feed-request-coordinator.mjs";
import { withConsumerRequestTimeout } from "@/lib/consumer-request-guard";

const feedMemoryCache = new Map<string, { products: any[]; savedAt: number }>();
const FEED_CACHE_TTL_MS = 30_000;

export const Route = createLazyFileRoute("/feed")({ component: FeedPage });

function FeedPage() {
  const fetchFeed = useServerFn(getPersonalizedFeed);
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  const retryFeedRef = useRef<(() => void) | null>(null);
  const currentSessionRef = useRef<{ user: { id: string }; access_token: string } | null>(null);
  const hasFeedProductsRef = useRef(false);
  useEffect(() => {
    let mounted = true;
    const coordinator = createRubiFeedRequestCoordinator();

    const load = async (session: { user: { id: string }; access_token: string } | null) => {
      currentSessionRef.current = session;
      const nextUserId = session?.user.id ?? null;
      const ticket = coordinator.begin(nextUserId);
      setUserId(nextUserId);
      if (!nextUserId && ticket.identityChanged) feedMemoryCache.clear();

      // Clear consumer data only when the authenticated identity changes.
      // Token refreshes and same-user updates refetch without flashing an empty Feed.
      if (ticket.identityChanged) {
        hasFeedProductsRef.current = false;
        setProducts([]);
        setIsLoading(true);
        setFeedError(null);
      }

      const cacheKey = nextUserId ?? "anonymous";
      const cached = feedMemoryCache.get(cacheKey);
      if (cached && Date.now() - cached.savedAt < FEED_CACHE_TTL_MS) {
        hasFeedProductsRef.current = Boolean(cached.products.length);
        setProducts(cached.products);
        setIsLoading(false);
        setFeedError(null);
      }

      try {
        const data = await withConsumerRequestTimeout(fetchFeed({
          data: {
            userId: nextUserId,
            accessToken: session?.access_token ?? null,
            limit: 12,
          },
        }), "O Feed demorou para responder. Tente novamente.");
        if (!mounted || !coordinator.isCurrent(ticket.version)) return;
        hasFeedProductsRef.current = Boolean(data?.length);
        const nextProducts = data || [];
        feedMemoryCache.set(cacheKey, { products: nextProducts, savedAt: Date.now() });
        setProducts(nextProducts);
        setFeedError(null);
        setIsLoading(false);
      } catch (err) {
        console.error("Feed load error:", err);
        if (!mounted || !coordinator.isCurrent(ticket.version)) return;
        setFeedError("Não foi possível carregar suas descobertas. Verifique sua conexão e tente novamente.");
        setIsLoading(false);
      }
    };

    retryFeedRef.current = () => {
      setIsLoading(!hasFeedProductsRef.current);
      setFeedError(null);
      void load(currentSessionRef.current);
    };

    let authEventSeen = false;
    const authFallback = window.setTimeout(() => {
      if (!mounted || authEventSeen) return;
      // Keep the public Feed usable if auth initialization itself is stalled.
      void load(null);
    }, 12_000);
    const { data: authSubscription } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      window.clearTimeout(authFallback);
      void load(session as { user: { id: string }; access_token: string } | null);
    });

    return () => {
      mounted = false;
      window.clearTimeout(authFallback);
      retryFeedRef.current = null;
      coordinator.invalidate();
      authSubscription.subscription.unsubscribe();
    };
  }, [fetchFeed]);

  useEffect(() => {
    if (retryCount > 0) retryFeedRef.current?.();
  }, [retryCount]);
  return (<><main className="container mx-auto max-w-7xl space-y-8 px-4 pb-16 pt-20 sm:space-y-10 sm:px-6 sm:pt-24 lg:px-8">
    <RubiConsumerExperienceHero />
    <RubiStorefrontEntry audience="consumer" />
    <nav aria-label="Explorar RUBI" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      <Link to="/videos" className="font-medium text-primary hover:underline">Explorar vídeos</Link>
      <Link to="/creators" className="text-muted-foreground hover:text-foreground hover:underline">Conheça o programa de criadores</Link>
    </nav>
    <RubiConversionGuide audience="consumer" />
    <ConsumerDemoShelf area="feed" />
    <RubiApprovedMovementShelf />
    <section aria-labelledby="rubi-feed-title" className="space-y-6">
      <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-4"><h2 id="rubi-feed-title" className="text-xl font-semibold tracking-tight sm:text-2xl">Produtos para descobrir</h2><Link to="/hub-shop" className="shrink-0 text-sm font-medium text-primary hover:underline">Ver loja</Link></div>
      {feedError && <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"><p>{feedError}</p><button type="button" onClick={() => setRetryCount((count) => count + 1)} className="mt-2 font-bold text-primary underline underline-offset-4">Tentar novamente</button></div>}
      {isLoading ? <div role="status" aria-label="Carregando descobertas" className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{[...Array(8)].map((_, i) => <div key={i} className="overflow-hidden rounded-3xl border bg-card"><div className="aspect-[4/4.5] animate-pulse bg-muted"/><div className="space-y-3 p-4"><div className="h-4 w-4/5 animate-pulse rounded bg-muted"/><div className="h-4 w-2/5 animate-pulse rounded bg-muted"/></div></div>)}</div> : products?.length ? <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {products.map((product) => <div key={product.id} className="relative min-w-0">{product.feedContext && <div className="mb-2 inline-flex max-w-full rounded-full border border-primary/15 bg-primary/[.06] px-3 py-1"><span className="truncate text-[9px] font-black uppercase tracking-[.12em] text-primary">{product.feedContext}</span></div>}<ProductCard id={product.id} slug={product.slug} categoryId={product.categoryId} title={product.title} price={product.price} previousPrice={product.previousPrice} discount={product.discount} image={product.image} marketplace={product.marketplace} rating={product.rating} reviewCount={product.reviewCount} affiliateUrl={product.affiliateUrl ?? null} hasVideo={product.hasVideo} isBestOffer={product.isBestOffer} affinityScore={product.affinityScore}/></div>)}
      </div> : !feedError ? <div className="rounded-xl border border-dashed bg-card px-5 py-10 text-center"><h3 className="text-base font-semibold">Nenhum produto disponível no momento</h3><p className="mt-1 text-sm text-muted-foreground">Volte mais tarde ou visite a loja.</p><Link to="/hub-shop" className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Ver loja</Link></div> : null}
    </section>
  </main>{userId && <RubiAffiliateMiniInvite userId={userId} />}</>);
}
