import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { ProductCard } from "./ProductCard";
import { Zap, Timer } from "lucide-react";
import { useEffect, useState } from "react";

export function FlashDeals() {
  const queryClient = useQueryClient();
  const { data: products } = useQuery({
    queryKey: ["flash-deals"],
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*, marketplaces(name), video_products(id)")
        .eq("status", "active")
        .not("flash_deal_ends_at", "is", null)
        .gt("flash_deal_ends_at", new Date().toISOString())
        .order("discount", { ascending: false })
        .limit(4);
      
      if (error) throw error;
      
      return (data ?? [])
        .filter(p => {
          const currentPrice = Number(p.current_price);
          const previousPrice = Number(p.previous_price);
          const endsAt = p.flash_deal_ends_at ? new Date(p.flash_deal_ends_at).getTime() : 0;
          return Number.isFinite(currentPrice) && currentPrice > 0 &&
            Number.isFinite(previousPrice) && previousPrice > currentPrice &&
            Number.isFinite(endsAt) && endsAt > Date.now();
        })
        .map(p => {
          const currentPrice = Number(p.current_price);
          const previousPrice = Number(p.previous_price);
          return {
            id: p.id,
            slug: p.slug ?? p.id,
            categoryId: p.category_id,
            title: p.title,
            price: currentPrice,
            previousPrice,
            // Discount is calculated from the same valid reference-price pair shown to the consumer.
            discount: Math.round(((previousPrice - currentPrice) / previousPrice) * 100),
            image: p.images?.[0] || "",
            marketplace: (p.marketplaces as any)?.name || "External",
            rating: p.rating,
            reviewCount: p.review_count,
            affiliateUrl: p.affiliate_url || null,
            hasVideo: p.video_products && p.video_products.length > 0,
            flashDealEndsAt: p.flash_deal_ends_at,
          };
        });
    },
  });

  if (!products || products.length === 0) return null;

  const mainFlashDeal = products[0];

  return (
    <section className="py-16 px-4 max-w-7xl mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div className="space-y-2">
          <Badge variant="outline" className="rounded-full px-4 border-primary/30 bg-primary/5 text-primary uppercase font-black tracking-widest text-[10px]">
            <Zap className="w-3.5 h-3.5 mr-2 animate-pulse" />
            Oferta Flash
          </Badge>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter italic uppercase">Ofertas Relâmpago</h2>
        </div>
        
        {mainFlashDeal?.flashDealEndsAt && (
          <div className="bg-primary text-primary-foreground px-6 py-4 rounded-2xl flex items-center gap-4 shadow-xl shadow-primary/20">
            <Timer className="w-6 h-6" />
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Expira em</span>
              <Countdown targetDate={mainFlashDeal.flashDealEndsAt} onExpire={() => { void queryClient.invalidateQueries({ queryKey: ["flash-deals"] }); }} />
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} {...product} />
        ))}
      </div>
    </section>
  );
}

function Countdown({ targetDate, onExpire }: { targetDate: string; onExpire: () => void }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    let expired = false;
    const update = () => {
      const distance = new Date(targetDate).getTime() - Date.now();
      if (!Number.isFinite(distance) || distance <= 0) {
        setTimeLeft("EXPIRADO");
        if (!expired) {
          expired = true;
          onExpire();
        }
        return;
      }
      const hours = Math.floor(distance / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);
      setTimeLeft(`${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [targetDate, onExpire]);

  return <span className="text-2xl font-black tracking-tight font-mono" aria-live="off">{timeLeft}</span>;
}
