import { createLazyFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Zap, ArrowRight, Tag } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { ConsumerDemoShelf } from "@/components/store/ConsumerDemoShelf";

export const Route = createLazyFileRoute("/deals")({ component: DealsPage });

function DealsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['deals'],
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    gcTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('id,slug,title,current_price,previous_price,discount,images,marketplaces(name),video_products(id),rating,review_count,affiliate_url,is_best_offer,offer_score')

        .eq('status', 'active')
        .gt('discount', 0)
        .order('discount', { ascending: false })
        .limit(40);
      
      if (error) throw error;
      
      return (data as any[]).map(p => ({
        id: p.id,
        slug: p.slug,
        categoryId: p.category_id,
        title: p.title,
        price: p.current_price,
        previousPrice: p.previous_price,
        discount: p.discount,
        image: p.images?.[0] || '',
        marketplace: (p.marketplaces as any)?.name || 'External',
        rating: p.rating,
        reviewCount: p.review_count,
        affiliateUrl: p.affiliate_url || null,
        hasVideo: p.video_products && p.video_products.length > 0,
        isBestOffer: p.is_best_offer,
        offerScore: p.offer_score
      }));

    },
  });

  return (
    <div className="container mx-auto max-w-7xl px-4 py-12 sm:py-20 reveal-on-scroll">
      <div className="mb-10 space-y-3 sm:mb-16 sm:space-y-4">
        <Badge variant="outline" className="px-5 py-2 rounded-full border-primary/30 bg-primary/5 text-primary glass-surface mb-4">
          <Tag className="w-3.5 h-3.5 mr-2" />
          VIGILÂNCIA ATIVA
        </Badge>
        <h1 className="text-4xl leading-none sm:text-6xl md:text-8xl font-black tracking-tighter uppercase italic">Ofertas</h1>
        <p className="max-w-2xl border-l-2 border-primary/20 pl-4 text-base font-medium tracking-tight text-muted-foreground sm:pl-6 sm:text-xl">
          Descontos de alta fidelidade mapeados em tempo real. Inteligência de marketplace verificada.
        </p>
      </div>

      <div className="sticky top-20 z-40 -mx-4 mb-8 border-y border-glass-border bg-background/80 p-3 backdrop-blur-xl sm:mb-12 sm:p-4">
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto pb-1 scrollbar-hide sm:gap-4">
          <Badge variant="outline" className="bg-primary text-primary-foreground font-black uppercase border-transparent">Todas as Ofertas</Badge>
          <Badge variant="outline" className="hover:bg-primary/5 font-black uppercase border-transparent">Ofertas Relâmpago</Badge>
          <Badge variant="outline" className="hover:bg-primary/5 font-black uppercase border-transparent">Maiores Descontos</Badge>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {isLoading 
          ? [...Array(8)].map((_, i) => <Skeleton key={i} className="aspect-[4/5] rounded-[2rem]" />)
          : data?.map((p) => <ProductCard key={p.id} {...p} />)
        }
      </div>
      <div className="mt-8 sm:mt-12"><ConsumerDemoShelf area="achadinhos" /></div>
    </div>
  );
}
