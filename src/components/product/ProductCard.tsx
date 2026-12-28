import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useState, useEffect, useRef } from "react";
import { useEngagement } from "@/hooks/useEngagement";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, ShoppingCart, Heart, PlayCircle, Award, Target, PackageOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackDiscoveryEvent, trackOutboundClick } from "@/lib/analytics";
import { validateAffiliateLink } from "@/lib/compliance.functions";
import { useServerFn } from "@tanstack/react-start";
import { Link, useNavigate } from "@tanstack/react-router";
import { AggregatedSocialProof } from "@/components/AggregatedSocialProof";

export interface ProductCardProps {
  id: string; slug: string; categoryId?: string | null | undefined; title?: string; price?: number | null | undefined;
  previousPrice?: number | null | undefined; discount?: number | null | undefined; image?: string;
  marketplace?: string; rating?: number | null | undefined; reviewCount?: number | null | undefined;
  affiliateUrl?: string | null; isLoading?: boolean; hasVideo?: boolean; isBestOffer?: boolean;
  affinityScore?: number | null;
}

export function ProductCard({ id, slug, categoryId, title, price, previousPrice, image, marketplace, rating, reviewCount, affiliateUrl, isLoading, hasVideo, isBestOffer, affinityScore }: ProductCardProps) {
  const { isFavorited, setIsFavorited, handleToggleFavorite } = useEngagement(id, categoryId);
  const validateLink = useServerFn(validateAffiliateLink);
  const navigate = useNavigate();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => { setImageFailed(false); }, [image]);
  const hasValidReferencePrice = typeof previousPrice === "number" && Number.isFinite(previousPrice) && previousPrice > 0 && typeof price === "number" && Number.isFinite(price) && previousPrice > price && price > 0;
  const savingsAmount = hasValidReferencePrice ? previousPrice - price : 0;
  const verifiedDiscount = hasValidReferencePrice ? Math.round((savingsAmount / previousPrice) * 100) : null;
  useEffect(() => {
    let active = true;
    let authEventSeen = false;
    let generation = 0;
    const checkFavorite = async (userId: string | null) => {
      const request = ++generation;
      if (!userId) { if (active && request === generation) setIsFavorited(false); return; }
      const { data, error } = await supabase.from("favorites").select("id").eq("user_id", userId).eq("product_id", id).maybeSingle();
      if (active && request === generation) setIsFavorited(!error && Boolean(data));
    };
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      void checkFavorite(session?.user?.id ?? null);
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (active && !authEventSeen) void checkFavorite(error ? null : data.session?.user?.id ?? null);
    });
    return () => { active = false; generation += 1; subscription.subscription.unsubscribe(); };
  }, [id, setIsFavorited]);
  useEffect(() => {
    const element = cardRef.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    let tracked = false;
    const observer = new IntersectionObserver((entries) => {
      if (tracked || !entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.5)) return;
      tracked = true;
      void trackDiscoveryEvent("recommendation_view", { product_id: id, placement: window.location.pathname }, { productId: id, ...(categoryId ? { categoryId } : {}) });
      observer.disconnect();
    }, { threshold: [0.5] });
    observer.observe(element);
    return () => observer.disconnect();
  }, [id, categoryId]);
  if (isLoading) return (<Card className="overflow-hidden border border-glass-border bg-glass-fallback rounded-[2.5rem]"><div className="aspect-[4/5] w-full relative overflow-hidden bg-muted"><Skeleton className="w-full h-full rounded-none"/><div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent"/></div><CardHeader className="p-6 space-y-3"><Skeleton className="h-7 w-3/4 rounded-lg bg-muted/30"/><Skeleton className="h-4 w-1/2 rounded-md bg-muted/20"/></CardHeader><CardContent className="p-6 pt-0 space-y-4"><Skeleton className="h-10 w-full rounded-xl bg-muted/30"/><div className="flex gap-2"><Skeleton className="h-12 w-full rounded-2xl bg-muted/40"/></div></CardContent></Card>);
  return (<Card ref={cardRef} className="rubi-product-card overflow-hidden group border border-glass-border hub-premium-surface hub-interactive elevation-1 hover:elevation-2 hover:-translate-y-1 transition-all duration-200 ease-out rounded-[2rem] relative">
    <div className="rubi-product-card__media relative aspect-[4/5] overflow-hidden bg-muted">
      {image && !imageFailed ? <img src={image} alt={title || "Imagem do produto"} loading="lazy" decoding="async" onError={() => setImageFailed(true)} className="rubi-product-card__image object-cover w-full h-full group-hover:scale-[1.035] transition-transform duration-300 ease-out"/> : <div className="rubi-product-card__placeholder flex h-full w-full flex-col items-center justify-center gap-3 px-5 text-center text-muted-foreground" role="img" aria-label="Imagem do produto indisponível"><span className="rubi-product-card__placeholder-icon grid h-16 w-16 place-items-center rounded-[1.4rem] border border-primary/15 bg-background/70 text-primary shadow-sm"><PackageOpen className="h-8 w-8" aria-hidden="true" /></span><span className="text-xs font-semibold tracking-wide">Imagem indisponível</span></div>}
      <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-60"/>
      <Button variant="ghost" size="icon" className={`absolute top-4 right-4 z-40 w-10 h-10 rounded-xl backdrop-blur-md border border-white/10 transition-colors duration-150 group/heart ${isFavorited ? 'bg-primary text-primary-foreground' : 'bg-background/20 text-white hover:bg-primary/20'}`} aria-label={isFavorited ? "Remover dos favoritos" : "Adicionar aos favoritos"} aria-pressed={isFavorited} onClick={async (e) => { e.preventDefault(); e.stopPropagation(); const { data: { user } } = await supabase.auth.getUser(); if (!user) { navigate({ to: "/register", search: { audience: "consumer", returnTo: window.location.pathname + window.location.search } }); return; } handleToggleFavorite(user.id); }}><Heart className={`w-5 h-5 group-hover/heart:scale-110 transition-transform ${isFavorited ? 'fill-current' : ''}`}/></Button>
      {verifiedDiscount !== null && verifiedDiscount > 0 && <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground font-black rounded-tr-none rounded-bl-none rounded-tl-xl rounded-br-xl px-4 py-1.5 shadow-2xl text-[10px] tracking-tighter z-30 border-none">-{verifiedDiscount}%</Badge>}
      {affinityScore !== null && affinityScore !== undefined && affinityScore >= 70 && <Badge className="absolute bottom-4 left-4 z-40 rounded-full border border-primary/30 bg-background/80 px-3 py-1.5 text-[10px] font-black tracking-wide text-primary shadow-xl backdrop-blur-md"><Target className="mr-1.5 h-3 w-3"/> {Math.round(affinityScore)}% compatível com você</Badge>}
      {hasVideo && <div className="absolute top-16 left-4 z-30"><div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white text-[9px] font-black uppercase tracking-widest"><PlayCircle className="w-3 h-3 text-primary"/>Assistir</div></div>}
      {marketplace && <Badge variant="secondary" className="absolute bottom-4 right-4 bg-background/50 border border-white/20 text-white rounded-full font-bold shadow-2xl px-3 py-1 text-[10px] tracking-widest uppercase z-30">{marketplace}</Badge>}
      {isBestOffer && <div className="absolute top-4 right-16 z-30"><Badge className="bg-amber-500 text-white border-none font-black rounded-full px-3 py-1 shadow-2xl text-[9px] tracking-widest uppercase flex items-center gap-1 italic"><Award className="w-3 h-3"/>Melhor Oferta</Badge></div>}
    </div>
    <CardContent className="p-6 space-y-4 relative z-10">
      <div className="space-y-2"><Link to="/product/$slug" params={{ slug }} onClick={() => { void trackDiscoveryEvent("recommendation_click", { product_id: id, destination: "product_detail", placement: window.location.pathname }, { productId: id, ...(categoryId ? { categoryId } : {}) }); }} className="block"><h3 className="font-black text-lg md:text-xl leading-[1.1] tracking-tight line-clamp-2 min-h-[2.5rem] md:min-h-[2.75rem] group-hover:text-primary transition-colors italic uppercase">{title}</h3></Link>{typeof rating === "number" && Number.isFinite(rating) && rating > 0 && rating <= 5 && <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground tracking-tighter"><div className="flex items-center gap-0.5">{[...Array(5)].map((_, i) => <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(rating) ? 'fill-primary text-primary' : 'fill-muted text-muted'}`}/>)}</div><span className="text-foreground">{rating.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}</span>{typeof reviewCount === "number" && Number.isFinite(reviewCount) && reviewCount > 0 && <span className="opacity-60 uppercase truncate">({reviewCount.toLocaleString("pt-BR")} avaliações)</span>}</div>}</div>
      <div className="flex flex-col gap-1"><div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-0">{typeof price === "number" && Number.isFinite(price) && price > 0 ? <span className="text-2xl md:text-3xl font-black tracking-[-0.05em] leading-none">R$ {price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span> : <span className="text-sm font-semibold text-muted-foreground">Consulte o preço no destino</span>}{hasValidReferencePrice && <span className="text-sm text-muted-foreground/60 line-through decoration-primary/60 font-black tracking-tighter">R$ {previousPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>}</div>{hasValidReferencePrice && <p className="inline-flex w-fit items-center rounded-full bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">Você economiza {savingsAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>}<div className="flex items-center gap-2 mt-1"><div className="w-1.5 h-1.5 rounded-full bg-primary"/><p className="text-[9px] text-muted-foreground uppercase tracking-[0.2em] font-black">{isBestOffer ? 'Destaque de oferta' : 'Compare preço e condições'}</p></div></div>
      <AggregatedSocialProof productId={id} variant="compact" className="mt-2"/>
    </CardContent>
    <CardFooter className="p-6 pt-0 relative z-10"><Button disabled={!affiliateUrl} className="rubi-product-card__cta w-full gap-2 md:gap-3 rounded-2xl h-12 md:h-14 text-sm md:text-base font-black uppercase tracking-tighter shadow-2xl shadow-primary/20 group-hover:shadow-primary/40 transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99]" onClick={async (e) => { if (!affiliateUrl) return; e.preventDefault(); const popup = window.open("about:blank", "_blank"); if (popup) popup.opener = null; try { const validation = await validateLink({ data: { url: affiliateUrl, marketplaceId: '00000000-0000-0000-0000-000000000000' } }); if (validation?.valid !== true) { popup?.close(); console.warn("[Compliance] Link validation failed, blocking navigation."); toast.error("Não foi possível validar este link com segurança. Tente novamente mais tarde."); return; } void trackOutboundClick(id, marketplace || 'Unknown', affiliateUrl).catch((error) => { console.error("Outbound click tracking failed:", error); }); if (popup) { popup.location.replace(affiliateUrl); } else { toast.info("Seu navegador bloqueou uma nova aba; continuaremos nesta página."); window.location.assign(affiliateUrl); } } catch (error) { popup?.close(); console.error("[Compliance] Affiliate destination validation failed:", error); toast.error("Falha ao verificar o link. A navegação foi bloqueada por segurança."); } }}><ShoppingCart className="w-5 h-5"/>{affiliateUrl ? "Adquirir Agora" : "Link indisponível"}</Button></CardFooter>
  </Card>);
}
