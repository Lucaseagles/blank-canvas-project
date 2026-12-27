import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getPublicBrandIdentity } from "@/lib/brand-identity.functions";
import { getPersonalizedFeed } from "@/lib/personalization.functions";
import { ProductCard } from "@/components/product/ProductCard";
import { ContinueBrowsing } from "@/components/product/ContinueBrowsing";
import { CategoryStrip } from "@/components/product/CategoryStrip";
import { BannerCarousel } from "@/components/product/BannerCarousel";
import { FlashDeals } from "@/components/product/FlashDeals";
import { RubiStorefrontSections } from "@/components/store/RubiStorefrontSections";
import { RubiApprovedMovementShelf } from "@/components/store/RubiApprovedMovementShelf";
import { SeasonalMerchandising } from "@/components/store/SeasonalMerchandising";
import { ArrowRight, BadgeCheck, Heart, Search, Sparkles, Video } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  loader: async ({ context }: { context: any }) => {
    try {
      await context.queryClient.ensureQueryData({
        queryKey: ["personalizedFeed", null, 8],
        queryFn: () => getPersonalizedFeed({ data: { userId: null, limit: 8 } }),
      });
    } catch (error) {
      console.error("Consumer home feed error:", error);
    }
  },
  component: ConsumerHome,
  head: () => ({
    title: "RUBI Eagles | Descubra melhor. Compre com inteligência.",
    meta: [
      { name: "description", content: "Achadinhos, vídeos, cupons e produtos selecionados para ajudar você a comparar oportunidades e comprar melhor." },
      { property: "og:title", content: "RUBI Eagles — Descubra melhor. Compre com inteligência." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function ConsumerHome() {
  const [identity, setIdentity] = useState<{ userId: string | null; accessToken: string | null } | null>(null);

  useEffect(() => {
    let active = true;
    const applySession = (session: { user?: { id: string } } | null) => {
      if (!active) return;
      setIdentity({
        userId: session?.user?.id ?? null,
        accessToken: (session as { access_token?: string } | null)?.access_token ?? null,
      });
    };
    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) throw error;
      applySession(data.session);
    }).catch(() => applySession(null));
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      // Apply the session delivered by Supabase immediately; avoid a second async
      // getSession call that could race with a subsequent sign-in/sign-out event.
      applySession(session);
    });
    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const { data: brand } = useQuery({
    queryKey: ["brand-identity"],
    queryFn: () => getPublicBrandIdentity(),
    staleTime: 60_000,
  });
  const { data: products = [], isPending: productsPending, isError: productsFailed, refetch: retryProducts } = useQuery({
    enabled: identity !== null,
    queryKey: ["personalizedFeed", identity?.userId ?? null, 8],
    queryFn: () => getPersonalizedFeed({
      data: {
        userId: identity?.userId ?? null,
        accessToken: identity?.accessToken ?? null,
        limit: 8,
      },
    }),
    staleTime: 30_000,
    gcTime: 5 * 60_000,
  });

  return (
    <main className="min-h-screen overflow-hidden bg-background pb-24">
      <section aria-labelledby="rubi-home-title" className="relative isolate mx-auto mt-16 w-full max-w-[1440px] px-3 pt-3 sm:mt-20 sm:px-6 lg:px-8">
        <div className="rubi-consumer-hero relative min-h-[520px] overflow-hidden rounded-[2rem] border border-[#315b8d]/50 bg-[#071426] shadow-[0_28px_90px_-45px_rgba(0,12,30,.85)] sm:min-h-[560px] lg:min-h-[600px]">
          <img src="/rubi-consumer-hero.svg" alt="Ilustração natalina neutra com presentes em azul-marinho, azul, prata e detalhes dourados" fetchPriority="high" className="rubi-consumer-hero__image absolute inset-0 h-full w-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061326]/95 via-[#071a33]/88 to-[#071a33]/28 sm:via-[#071a33]/78" />
          <div className="relative z-10 flex min-h-[520px] max-w-2xl flex-col justify-center px-6 py-12 sm:min-h-[560px] sm:px-10 lg:min-h-[600px] lg:px-16">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#8db9ed]/35 bg-[#0c2340]/80 px-4 py-2 text-[10px] font-black uppercase tracking-[.2em] text-[#dcecff] shadow-sm backdrop-blur">
              <Sparkles className="h-4 w-4" /> {brand?.displayName ?? "RUBI Eagles"} · Descobertas inteligentes
            </span>
            <h1 id="rubi-home-title" className="mt-7 max-w-xl text-4xl font-black leading-[1.02] tracking-[-.055em] text-white sm:text-5xl lg:text-7xl">
              O futuro das ofertas começa com uma descoberta melhor.
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-[#d3e1f2] sm:text-base sm:leading-8">
              Achadinhos, ofertas, vídeos e produtos reunidos em uma experiência de descoberta inteligente. Encontre oportunidades, compare informações disponíveis e decida com mais confiança.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rubi-premium-button h-12 rounded-xl bg-[#1769c2] px-6 font-bold text-white shadow-lg shadow-[#1769c2]/30 hover:bg-[#0f55a4]">
                <Link to="/feed">Explorar descobertas <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-xl border-[#8db9ed]/35 bg-[#102947]/85 px-5 font-bold text-white hover:bg-[#17395f]">
                <Link to="/hub-shop">Conhecer a RUBI Store</Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#d5e4f7]">
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="h-4 w-4" /> Compare antes de comprar</span>
              <span className="inline-flex items-center gap-1.5"><Heart className="h-4 w-4" /> Salve seus favoritos</span>
              <span className="inline-flex items-center gap-1.5"><Video className="h-4 w-4" /> Descubra por vídeos</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-5 max-w-[1400px] px-3 sm:px-6 lg:px-8">
        <section aria-label="Sincronização do perfil do consumidor" className="relative overflow-hidden rounded-2xl border border-[#315b8d]/35 bg-gradient-to-r from-[#eaf3ff] via-[#f2f7ff] to-[#e3edfb] p-4 text-[#102844] shadow-[0_18px_55px_-42px_rgba(0,24,58,.35)] dark:from-[#10243d] dark:via-[#0d1d32] dark:to-[#101a2b] dark:text-[#eaf3ff] sm:flex sm:items-center sm:justify-between sm:gap-5 sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#dcecff] text-[#15549a] shadow-sm dark:bg-white/10 dark:text-[#b9d9ff]"><Sparkles className="h-5 w-5" /></span>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[.18em] text-[#15549a] dark:text-[#9ecbff]">{identity?.userId ? "Perfil conectado" : "Sua RUBI começa com você"}</p>
              <h2 className="mt-1 text-base font-black sm:text-lg">{identity?.userId ? "Suas descobertas podem acompanhar suas preferências." : "Sincronize seu perfil e leve suas descobertas com você."}</h2>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-[#49617c] dark:text-[#c5d8ef]">{identity?.userId ? "Sua sessão está ativa. Acesse seu espaço para ajustar interesses, acompanhar favoritos e organizar sua experiência." : "Entre ou crie uma conta gratuita para salvar favoritos, escolher categorias e continuar de onde parou. Explorar continua livre, mesmo sem cadastro."}</p>
            </div>
          </div>
          <div className="mt-4 flex shrink-0 flex-wrap gap-2 sm:mt-0 sm:justify-end">
            {identity?.userId ? (
              <Button asChild className="rubi-premium-button rounded-xl bg-[#1769c2] font-bold text-white hover:bg-[#0f55a4]"><Link to="/profile">Abrir meu perfil <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            ) : (
              <><Button asChild className="rounded-xl bg-[#1769c2] font-bold text-white hover:bg-[#0f55a4]"><Link to="/auth">Entrar no sistema</Link></Button><Button asChild variant="outline" className="rounded-xl border-[#8db9ed]/35 bg-white/75 font-bold text-[#12345a] dark:bg-white/5 dark:text-[#dcecff]"><Link to="/register" search={{ audience: "consumer" }}>Criar conta gratuita</Link></Button></>
            )}
          </div>
        </section>
      </div>

      <div className="mx-auto mt-8 max-w-7xl space-y-8 px-3 sm:px-6 lg:px-8">
        <section aria-label="Buscar oportunidades" className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div><p className="text-sm font-bold">Sua próxima boa compra pode estar aqui.</p><p className="mt-1 text-xs text-muted-foreground">Explore por categoria, preço, vídeo ou seleção.</p></div>
          <Button asChild variant="outline" className="rounded-xl"><Link to="/search" search={{ q: "" }}><Search className="mr-2 h-4 w-4" /> Buscar produtos</Link></Button>
        </section>
        <section aria-label="Explore a RUBI" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link to="/search" search={{ q: "" }} className="rubi-discovery-tile group rounded-2xl border bg-card p-4 transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg active:translate-y-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none">
            <Search className="h-5 w-5 text-primary" /><h2 className="mt-3 font-black">Busca global</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">Encontre produtos e compare oportunidades no catálogo disponível.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">Buscar agora <ArrowRight className="h-3 w-3" /></span>
          </Link>
          <Link to="/videos" className="rubi-discovery-tile group rounded-2xl border bg-card p-4 transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg active:translate-y-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none">
            <Video className="h-5 w-5 text-primary" /><h2 className="mt-3 font-black">Comércio em vídeo</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">Descubra produtos por demonstrações e conteúdos relacionados.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">Assistir vídeos <ArrowRight className="h-3 w-3" /></span>
          </Link>
          <Link to="/alerts" className="rubi-discovery-tile group rounded-2xl border bg-card p-4 transition-colors hover:border-primary/40">
            <Sparkles className="h-5 w-5 text-primary" /><h2 className="mt-3 font-black">Alertas de preço</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">Acompanhe seus produtos e os sinais de preço registrados pela RUBI.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">Ver alertas <ArrowRight className="h-3 w-3" /></span>
          </Link>
          <Link to="/profile" className="rubi-discovery-tile group rounded-2xl border bg-card p-4 transition-colors hover:border-primary/40">
            <Heart className="h-5 w-5 text-primary" /><h2 className="mt-3 font-black">Seu espaço RUBI</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">Acesse preferências, favoritos e acompanhamento das suas declarações de compra.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">Entrar no perfil <ArrowRight className="h-3 w-3" /></span>
          </Link>
        </section>
        <CategoryStrip />
        <ContinueBrowsing compact limit={8} />
        <SeasonalMerchandising />
        <BannerCarousel />
        <div className="space-y-8" aria-label="Achadinhos em marketplaces externos">
          <header className="space-y-2 rounded-2xl border border-primary/15 bg-card/70 p-5 sm:p-6">
            <p className="text-[10px] font-black uppercase tracking-[.2em] text-primary">Achadinhos · marketplaces externos</p>
            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">Descobertas para comparar e aproveitar.</h2>
            <p className="max-w-3xl text-sm leading-6 text-muted-foreground">Produtos de vendedores e marketplaces externos, apresentados pela RUBI para facilitar a descoberta. O preço, o estoque, o frete e as condições finais precisam ser conferidos no destino da compra.</p>
          </header>
          <FlashDeals />
          <section aria-labelledby="rubi-featured-products" className="space-y-5">
            <header className="flex flex-wrap items-end justify-between gap-3">
              <div><p className="text-[10px] font-black uppercase tracking-[.2em] text-primary">Seleção externa para descobrir</p><h2 id="rubi-featured-products" className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Oportunidades em destaque</h2><p className="mt-1 text-sm text-muted-foreground">Compare as informações disponíveis antes de seguir para o vendedor.</p></div>
              <Link to="/feed" className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">Ver todas <ArrowRight className="h-4 w-4" /></Link>
            </header>
            {identity === null || productsPending ? <div role="status" aria-label="Carregando oportunidades" className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{[...Array(4)].map((_, index) => <div key={index} className="overflow-hidden rounded-2xl border bg-card"><div className="aspect-[4/4.5] animate-pulse bg-muted" /><div className="space-y-3 p-4"><div className="h-4 w-4/5 rounded bg-muted" /><div className="h-4 w-2/5 rounded bg-muted" /></div></div>)}</div> : productsFailed ? <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center"><h3 className="font-bold">Não foi possível carregar as oportunidades.</h3><p className="mt-1 text-sm text-muted-foreground">Sua experiência continua disponível. Tente carregar esta seleção novamente.</p><Button type="button" onClick={() => void retryProducts()} className="mt-4 rounded-xl bg-[#1769c2] font-bold text-white hover:bg-[#0f55a4]">Tentar novamente</Button></div> : products.length ? <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{products.map((product: any) => <ProductCard key={product.id} id={product.id} slug={product.slug} categoryId={product.categoryId} title={product.title} price={product.price} previousPrice={product.previousPrice} discount={product.discount} image={product.image} marketplace={product.marketplace} rating={product.rating} reviewCount={product.reviewCount} affiliateUrl={product.affiliateUrl ?? null} hasVideo={product.hasVideo} isBestOffer={product.isBestOffer} affinityScore={product.affinityScore} />)}</div> : <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">Novas descobertas estarão disponíveis em breve.</div>}
          </section>
        </div>
        <div className="space-y-6" aria-label="Catálogo oficial RUBI Store">
          <header className="space-y-2 rounded-2xl border border-[#315b8d]/30 bg-gradient-to-r from-[#edf4ff] to-[#e1edfc] p-5 text-[#102844] dark:from-[#10243d] dark:to-[#101a2b] dark:text-[#eaf3ff] sm:p-6">
            <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#15549a] dark:text-[#9ecbff]">RUBI Store · catálogo oficial</p>
            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">Uma vitrine própria, separada dos achadinhos externos.</h2>
            <p className="max-w-3xl text-sm leading-6 opacity-80">Aqui ficam os produtos e movimentos oficiais publicados na RUBI Store. Este catálogo tem origem e condições próprias; não é misturado com os produtos de marketplaces externos.</p>
          </header>
          <RubiApprovedMovementShelf />
          <RubiStorefrontSections />
          <div className="flex justify-end"><Link to="/hub-shop" className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">Explorar a RUBI Store <ArrowRight className="h-4 w-4" /></Link></div>
        </div>
        <section id="rubi-trust-center" aria-labelledby="rubi-trust-title" className="rounded-3xl border border-[#315b8d]/55 bg-gradient-to-br from-[#102b4b] via-[#0b1d34] to-[#050d19] p-6 text-[#eaf3ff] shadow-[0_22px_60px_-38px_rgba(0,20,48,.9)] sm:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#8fc5ff]">Confiança faz parte da descoberta</p>
              <h2 id="rubi-trust-title" className="mt-2 text-2xl font-black">Compare com clareza. Compre com consciência.</h2>
              <p className="mt-2 text-sm leading-6 opacity-80">A RUBI apresenta as informações disponíveis sobre preço, referência e origem da oferta. Estoque, frete, prazo e condições finais devem ser confirmados no ambiente do vendedor antes da compra.</p>
            </div>
            <div className="grid min-w-[220px] gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-[#62adff]" /> Economia só com referência válida</span>
              <span className="inline-flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-[#62adff]" /> Checkout no destino informado</span>
              <span className="inline-flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-[#62adff]" /> Compra confirmada não é apenas clique</span>
            </div>
          </div>
        </section>
        <section className="rounded-3xl border border-[#315b8d]/55 bg-gradient-to-br from-[#102b4b] via-[#0b1d34] to-[#050d19] p-6 text-[#eaf3ff] shadow-[0_22px_60px_-38px_rgba(0,20,48,.9)] sm:p-8">
          <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#8fc5ff]">Sua experiência RUBI</p>
          <h2 className="mt-2 text-2xl font-black">Organize suas descobertas do seu jeito.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#c5d8ef]">Crie sua conta gratuita quando quiser salvar favoritos, acompanhar seu histórico e ajustar suas categorias de interesse. Você pode continuar explorando sem cadastro.</p>
          <div className="mt-5 flex flex-wrap gap-3"><Button asChild className="rounded-xl bg-[#1769c2] text-white hover:bg-[#0f55a4]"><Link to="/register" search={{ audience: "consumer" }}>Criar conta gratuita <ArrowRight className="ml-2 h-4 w-4" /></Link></Button><Button asChild variant="outline" className="rounded-xl border-[#8db9ed]/40 bg-[#102947]/85 text-[#eaf3ff] hover:bg-[#17395f]"><Link to="/videos">Ver vídeos <Video className="ml-2 h-4 w-4" /></Link></Button></div>
        </section>
        <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t pt-6 text-xs text-muted-foreground">
          <span>RUBI Eagles · Experiência do consumidor</span>
          <Link to="/onboarding" search={{ audience: "merchant", returnTo: "/wholesale" }} className="hover:text-primary">Acesso lojista</Link>
          <Link to="/onboarding" search={{ audience: "partner", returnTo: "/partner/portal" }} className="hover:text-primary">Acesso parceiros</Link>
        </footer>
      </div>
    </main>
  );
}
