import { createFileRoute, Link } from "@tanstack/react-router";
import { getPersonalizedFeed } from "@/lib/personalization.functions";
import { ProductCard } from "@/components/product/ProductCard";
import { useServerFn } from "@tanstack/react-start";
import { Zap, Sparkles } from "lucide-react";
import { RubiConsumerExperienceHero } from "@/components/store/RubiConsumerExperienceHero";
import { RubiConversionGuide } from "@/components/growth/RubiConversionGuide";
import { RubiApprovedMovementShelf } from "@/components/store/RubiApprovedMovementShelf";
import { RubiAffiliateMiniInvite } from "@/components/profile/RubiAffiliateMiniInvite";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/feed")({
  head: () => ({ meta: [{ title: "Descubra — RUBI Eagles" }, { name: "description", content: "Descubra produtos, histórias e oportunidades selecionadas para você na RUBI Eagles." }] }),
  component: FeedPage,
});

function FeedPage() {
  const fetchFeed = useServerFn(getPersonalizedFeed);
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => { let mounted = true; const load = async () => { try { const { data: { session } } = await supabase.auth.getSession(); const data = await fetchFeed({ data: { userId: session?.user.id ?? null, accessToken: session?.access_token ?? null, limit: 12 } }); if (mounted) { setUserId(session?.user.id ?? null); setProducts(data || []); setIsLoading(false); } } catch (err) { console.error("Feed load error:", err); if (mounted) setIsLoading(false); } }; load(); return () => { mounted = false; }; }, [fetchFeed]);
  const featured = products[0];
  return (<><main className="container mx-auto max-w-7xl space-y-8 px-4 pb-16 pt-20 sm:space-y-10 sm:px-6 sm:pt-24 lg:px-8">
    <RubiConsumerExperienceHero featuredProduct={featured ? { id: featured.id, title: featured.title, image: featured.image, price: featured.price, category: featured.category } : null} />
    <RubiConversionGuide audience="consumer" />
    <RubiApprovedMovementShelf />
    <section aria-label="Conheça a rede de parceiros" className="relative overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-r from-primary/[.10] via-card to-card p-5 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="max-w-xl"><p className="text-[10px] font-black uppercase tracking-[.2em] text-primary">RUBI PARTNERS</p><h2 className="mt-2 text-xl font-black tracking-tight sm:text-2xl">Você cria conteúdo ou é referência no seu nicho?</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Conheça a rede de parceiros, especialistas e criadores e solicite acesso às oportunidades elegíveis.</p></div><Link to="/creators" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-primary/25 px-4 py-3 text-sm font-bold text-primary transition hover:bg-primary/10">Conhecer a rede <Sparkles className="ml-2 h-4 w-4"/></Link></div>
    </section>
    <section aria-labelledby="rubi-feed-title" className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-border/60 pb-5 sm:flex-row sm:items-end sm:justify-between"><div><Badge variant="outline" className="mb-3 rounded-full border-primary/25 bg-primary/[.06] px-3 py-1 text-primary"><Sparkles className="mr-1.5 h-3 w-3"/> Seleção inteligente</Badge><h2 id="rubi-feed-title" className="text-3xl font-black tracking-[-.04em] sm:text-4xl">Descobertas para você</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Uma seleção dinâmica de produtos e novidades. Explore no seu ritmo e encontre algo que combine com você.</p></div><Link to="/hub-shop" className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">Ver toda a RUBI Store <span aria-hidden="true">→</span></Link></div>
      {isLoading ? <div role="status" aria-label="Carregando descobertas" className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{[...Array(8)].map((_, i) => <div key={i} className="overflow-hidden rounded-3xl border bg-card"><div className="aspect-[4/4.5] animate-pulse bg-muted"/><div className="space-y-3 p-4"><div className="h-4 w-4/5 animate-pulse rounded bg-muted"/><div className="h-4 w-2/5 animate-pulse rounded bg-muted"/></div></div>)}</div> : products?.length ? <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <Link to="/videos" className="group relative col-span-2 flex min-h-[220px] flex-col justify-end overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-[#24153e] via-[#151329] to-[#0b1728] p-6 text-white shadow-xl sm:col-span-1 sm:min-h-[360px]"><div aria-hidden="true" className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-fuchsia-400/20 blur-3xl transition duration-500 group-hover:scale-125"/><div className="relative"><span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10"><Zap className="h-6 w-6 text-fuchsia-200"/></span><p className="text-[10px] font-black uppercase tracking-[.2em] text-violet-200">RUBI STORIES</p><h3 className="mt-2 text-2xl font-black leading-tight">Veja. Descubra. Inspire-se.</h3><p className="mt-2 text-xs leading-5 text-white/60">Conteúdos e demonstrações em vídeo para conhecer melhor cada descoberta.</p><span className="mt-5 inline-flex items-center gap-2 text-xs font-bold">Explorar vídeos <span aria-hidden="true">→</span></span></div></Link>
        {products.map((product) => <div key={product.id} className="relative min-w-0">{product.feedContext && <div className="mb-2 inline-flex max-w-full rounded-full border border-primary/15 bg-primary/[.06] px-3 py-1"><span className="truncate text-[9px] font-black uppercase tracking-[.12em] text-primary">{product.feedContext}</span></div>}<ProductCard id={product.id} slug={product.slug} categoryId={product.categoryId} title={product.title} price={product.price} previousPrice={product.previousPrice} discount={product.discount} image={product.image} marketplace={product.marketplace} rating={product.rating} reviewCount={product.reviewCount} affiliateUrl={product.affiliateUrl ?? null} hasVideo={product.hasVideo} isBestOffer={product.isBestOffer} offerScore={product.offerScore} affinityScore={product.affinityScore}/></div>)}
      </div> : <div className="rounded-3xl border border-dashed bg-card px-6 py-14 text-center sm:px-10"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Sparkles className="h-7 w-7"/></div><h3 className="mt-5 text-xl font-black">Estamos preparando novas descobertas</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Ainda não há produtos elegíveis para esta seleção. Enquanto isso, explore a loja oficial e os conteúdos da RUBI.</p><div className="mt-5 flex flex-wrap justify-center gap-3"><Link to="/hub-shop" className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">Explorar a loja</Link><Link to="/videos" className="rounded-xl border px-5 py-3 text-sm font-bold">Ver vídeos</Link></div></div>}
    </section>
  </main>{userId && <RubiAffiliateMiniInvite userId={userId} />}</>);
}
