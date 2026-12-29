import { createLazyFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Tag } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { ConsumerDemoShelf } from "@/components/store/ConsumerDemoShelf";
import { withConsumerRequestTimeout } from "@/lib/consumer-request-guard";

export const Route = createLazyFileRoute("/deals")({ component: DealsPage });

function DealsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['deals'],
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    queryFn: () => withConsumerRequestTimeout((async () => {
      const { data, error } = await supabase
        .from('products')
        .select('id,slug,category_id,title,current_price,previous_price,discount,images,marketplaces(name),video_products(id),rating,review_count,affiliate_url,is_best_offer,offer_score')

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
    })(), "As ofertas do catálogo demoraram para responder."),
    retry: false,
  });

  if (error) {
    return (
      <main className="container mx-auto max-w-7xl px-4 py-16 text-center" role="alert">
        <Tag className="mx-auto h-10 w-10 text-destructive" />
        <h1 className="mt-4 text-2xl font-black">Não foi possível carregar as ofertas</h1>
        <p className="mt-2 text-sm text-muted-foreground">Tente novamente. Os preços e condições devem ser conferidos na plataforma de origem.</p>
        <button type="button" onClick={() => void refetch()} className="mt-4 font-bold text-primary underline">Tentar novamente</button>
      </main>
    );
  }

  return (
    <main className="container mx-auto max-w-7xl px-4 py-12 sm:py-20">
      <header className="mb-10 space-y-3 sm:mb-16 sm:space-y-4">
        <Badge variant="outline" className="mb-4 border-primary/30 bg-primary/5 px-5 py-2 text-primary">
          <Tag className="mr-2 h-3.5 w-3.5" />
          OFERTAS DO CATÁLOGO
        </Badge>
        <h1 className="text-4xl font-black uppercase italic tracking-tighter leading-none sm:text-6xl md:text-8xl">Ofertas</h1>
        <p className="max-w-2xl border-l-2 border-primary/20 pl-4 text-base font-medium tracking-tight text-muted-foreground sm:pl-6 sm:text-xl">
          Descubra oportunidades cadastradas no RUBI Eagles. Preços, disponibilidade, cupons e condições podem mudar na plataforma de origem.
        </p>
      </header>

      <section aria-label="Ofertas disponíveis" className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {isLoading
          ? <div role="status" aria-label="Carregando ofertas do catálogo" className="contents">{[...Array(8)].map((_, i) => <Skeleton key={i} className="aspect-[4/5] rounded-[2rem]" />)}</div>
          : data?.length
            ? data.map((p) => <ProductCard key={p.id} {...p} />)
            : <div className="col-span-full rounded-3xl border border-dashed bg-card px-6 py-14 text-center">
                <Tag className="mx-auto h-10 w-10 text-muted-foreground" />
                <h2 className="mt-4 text-xl font-black">Nenhuma oferta disponível agora</h2>
                <p className="mt-2 text-sm text-muted-foreground">Volte mais tarde para conferir novas oportunidades.</p>
              </div>
        }
      </section>
      <div className="mt-8 sm:mt-12"><ConsumerDemoShelf area="achadinhos" /></div>
    </main>
  );
}
