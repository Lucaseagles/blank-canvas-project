import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { getPublicBrandIdentity } from "@/lib/brand-identity.functions";
import { getPersonalizedFeed } from "@/lib/personalization.functions";
import { ProductCard } from "@/components/product/ProductCard";
import { CategoryStrip } from "@/components/product/CategoryStrip";
import { BannerCarousel } from "@/components/product/BannerCarousel";
import { FlashDeals } from "@/components/product/FlashDeals";
import { RubiStorefrontSections } from "@/components/store/RubiStorefrontSections";
import { RubiApprovedMovementShelf } from "@/components/store/RubiApprovedMovementShelf";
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
  const { data: brand } = useQuery({
    queryKey: ["brand-identity"],
    queryFn: () => getPublicBrandIdentity(),
    staleTime: 60_000,
  });
  const { data: products } = useSuspenseQuery({
    queryKey: ["personalizedFeed", null, 8],
    queryFn: () => getPersonalizedFeed({ data: { userId: null, limit: 8 } }),
  });

  return (
    <main className="min-h-screen overflow-hidden bg-background pb-24">
      <section aria-labelledby="rubi-home-title" className="relative isolate mx-auto mt-16 w-full max-w-[1440px] px-3 pt-3 sm:mt-20 sm:px-6 lg:px-8">
        <div className="relative min-h-[520px] overflow-hidden rounded-[2rem] border border-[#d9b2c5]/30 bg-[#fff5ef] shadow-[0_28px_90px_-45px_rgba(83,25,63,.45)] sm:min-h-[560px] lg:min-h-[600px]">
          <img src="/rubi-consumer-hero.svg" alt="Composição editorial de produtos e presentes em tons de ameixa, rosa e dourado" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#fff8f2]/95 via-[#fff8f2]/82 to-[#fff8f2]/5 sm:via-[#fff8f2]/72" />
          <div className="relative z-10 flex min-h-[520px] max-w-2xl flex-col justify-center px-6 py-12 sm:min-h-[560px] sm:px-10 lg:min-h-[600px] lg:px-16">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#a64d78]/20 bg-white/75 px-4 py-2 text-[10px] font-black uppercase tracking-[.2em] text-[#7d3158] shadow-sm backdrop-blur">
              <Sparkles className="h-4 w-4" /> {brand?.displayName ?? "RUBI Eagles"} · Descobertas inteligentes
            </span>
            <h1 id="rubi-home-title" className="mt-7 max-w-xl text-4xl font-black leading-[1.02] tracking-[-.055em] text-[#401a35] sm:text-5xl lg:text-7xl">
              Comprar bem é encontrar oportunidades de verdade.
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-[#69465b] sm:text-base sm:leading-8">
              Achadinhos, vídeos, cupons e produtos selecionados em um só lugar. Compare condições, descubra vantagens e escolha com tranquilidade.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 rounded-xl bg-[#7e2859] px-6 font-bold text-white shadow-lg shadow-[#7e2859]/20 hover:bg-[#632047]">
                <Link to="/feed">Explorar descobertas <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-xl border-[#a64d78]/30 bg-white/80 px-5 font-bold text-[#632047] hover:bg-white">
                <Link to="/hub-shop">Conhecer a RUBI Store</Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#75465f]">
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="h-4 w-4" /> Compare antes de comprar</span>
              <span className="inline-flex items-center gap-1.5"><Heart className="h-4 w-4" /> Salve seus favoritos</span>
              <span className="inline-flex items-center gap-1.5"><Video className="h-4 w-4" /> Descubra por vídeos</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-8 max-w-7xl space-y-8 px-3 sm:px-6 lg:px-8">
        <section aria-label="Buscar oportunidades" className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div><p className="text-sm font-bold">Sua próxima boa compra pode estar aqui.</p><p className="mt-1 text-xs text-muted-foreground">Explore por categoria, preço, vídeo ou seleção.</p></div>
          <Button asChild variant="outline" className="rounded-xl"><Link to="/search" search={{ q: "" }}><Search className="mr-2 h-4 w-4" /> Buscar produtos</Link></Button>
        </section>
        <CategoryStrip />
        <BannerCarousel />
        <FlashDeals />
        <RubiApprovedMovementShelf />
        <RubiStorefrontSections />
        <section aria-labelledby="rubi-featured-products" className="space-y-5">
          <header className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-[10px] font-black uppercase tracking-[.2em] text-primary">Achadinhos para descobrir</p><h2 id="rubi-featured-products" className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Oportunidades em destaque</h2><p className="mt-1 text-sm text-muted-foreground">Veja os detalhes e confira as condições de cada oferta.</p></div>
            <Link to="/feed" className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">Ver todas <ArrowRight className="h-4 w-4" /></Link>
          </header>
          {products?.length ? <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{products.map((product: any) => <ProductCard key={product.id} id={product.id} slug={product.slug} categoryId={product.categoryId} title={product.title} price={product.price} previousPrice={product.previousPrice} discount={product.discount} image={product.image} marketplace={product.marketplace} rating={product.rating} reviewCount={product.reviewCount} affiliateUrl={product.affiliateUrl ?? null} hasVideo={product.hasVideo} isBestOffer={product.isBestOffer} offerScore={product.offerScore} affinityScore={product.affinityScore} />)}</div> : <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">Novas descobertas estarão disponíveis em breve.</div>}
        </section>
        <section className="rounded-3xl border border-[#a64d78]/20 bg-gradient-to-br from-[#fff4f7] to-[#f5eaf2] p-6 text-[#51213f] sm:p-8">
          <p className="text-[10px] font-black uppercase tracking-[.2em] text-[#87345f]">Sua experiência RUBI</p>
          <h2 className="mt-2 text-2xl font-black">Organize suas descobertas do seu jeito.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#765268]">Crie sua conta gratuita quando quiser salvar favoritos, acompanhar seu histórico e ajustar suas categorias de interesse. Você pode continuar explorando sem cadastro.</p>
          <div className="mt-5 flex flex-wrap gap-3"><Button asChild className="rounded-xl bg-[#7e2859] text-white hover:bg-[#632047]"><Link to="/register" search={{ audience: "consumer" }}>Criar conta gratuita <ArrowRight className="ml-2 h-4 w-4" /></Link></Button><Button asChild variant="outline" className="rounded-xl border-[#a64d78]/30 bg-white/70 text-[#632047]"><Link to="/videos">Ver vídeos <Video className="ml-2 h-4 w-4" /></Link></Button></div>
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
