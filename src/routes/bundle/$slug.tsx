import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { getBundleDetails } from '@/lib/relationships.functions';
import { withConsumerRequestTimeout } from '@/lib/consumer-request-guard';
import { ProductCard } from '@/components/product/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Package, Sparkles } from 'lucide-react';
import { CustomBreadcrumbs } from '@/components/layout/Breadcrumbs';

export const Route = createFileRoute('/bundle/$slug')({
  head: ({ params }) => {
    const nome = params.slug.replace(/-/g, ' ');
    return {
      meta: [
        { title: `Combo ${nome} — Kit de Ofertas` },
        { name: "description", content: `Kit combinado ${nome} com produtos selecionados e melhor custo-benefício.` },
        { property: "og:title", content: `Combo ${nome} — Kit de Ofertas` },
        { property: "og:description", content: `Kit combinado ${nome} com produtos selecionados e melhor custo-benefício.` },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: BundlePage,
});

function BundlePage() {
  const { slug } = Route.useParams();
  const fetchBundle = useServerFn(getBundleDetails);
  const query = useQuery({
    queryKey: ['bundle', slug],
    queryFn: () => withConsumerRequestTimeout(
      fetchBundle({ data: slug }),
      'O combo demorou para responder. Tente novamente.',
    ),
    retry: false,
  });
  const bundle = query.data;
  const products = bundle?.products?.filter(({ product }: any) => product);

  if (query.isLoading) {
    return <main aria-busy="true" className="container mx-auto min-h-[60vh] py-24 px-4 text-center">
      <p role="status" aria-label="Carregando combo">Carregando combo...</p>
      <div className="mx-auto mt-6 h-24 w-full max-w-2xl animate-pulse rounded-3xl bg-muted" />
    </main>;
  }

  if (query.isError) {
    return <main className="container mx-auto min-h-[60vh] py-24 px-4 text-center">
      <div role="alert" className="mx-auto max-w-2xl rounded-2xl border p-8">
        <h1 className="text-2xl font-black">Não foi possível carregar este combo</h1>
        <p className="mt-2 text-sm text-muted-foreground">{query.error instanceof Error ? query.error.message : 'Ocorreu uma falha temporária.'}</p>
        <button type="button" onClick={() => void query.refetch()} className="mt-5 font-bold text-primary underline underline-offset-4">Tentar novamente</button>
      </div>
    </main>;
  }

  if (!bundle) {
    return <main className="container mx-auto min-h-[60vh] py-24 px-4 text-center">
      <h1 className="text-3xl font-black uppercase italic">Combo não encontrado</h1>
      <p className="mt-3 text-muted-foreground">Este combo pode ter sido removido ou não está disponível.</p>
      <a href="/deals" className="mt-5 inline-flex font-bold text-primary underline underline-offset-4">Explorar ofertas</a>
    </main>;
  }

  return (
    <main aria-busy="false" className="container mx-auto py-12 px-4 max-w-7xl space-y-12">
      <CustomBreadcrumbs items={[{ label: 'Deals', to: '/deals' }, { label: 'Combos', to: '/feed' }, { label: bundle.title }]} />
      <section className="relative py-16 px-8 rounded-[3rem] overflow-hidden bg-glass border border-glass-border shadow-2xl text-center">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/10 to-transparent" />
        <div className="max-w-3xl mx-auto space-y-6">
          <Badge className="px-5 py-2 rounded-full border-primary/30 bg-primary/5 text-primary glass-surface uppercase font-black tracking-widest text-xs"><Package className="w-4 h-4 mr-2" /> Combo RUBI</Badge>
          <h1 className="text-4xl md:text-7xl font-black tracking-[-0.07em] leading-[0.9] uppercase italic">{bundle.title}</h1>
          {bundle.description && <p className="text-lg md:text-xl text-muted-foreground leading-relaxed font-medium">{bundle.description}</p>}
        </div>
      </section>
      <section className="space-y-8">
        <div className="flex items-center gap-4 border-b border-glass-border pb-6">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20"><Sparkles className="w-6 h-6" /></div>
          <div><h2 className="text-2xl font-black uppercase italic tracking-tighter">Produtos incluídos</h2><p className="text-xs text-muted-foreground">{products?.length ?? 0} produto(s) neste combo</p></div>
        </div>
        {!products?.length ? <div role="status" className="rounded-2xl border border-dashed p-10 text-center">
          <h3 className="font-bold">Este combo ainda não possui produtos disponíveis</h3>
          <p className="mt-2 text-sm text-muted-foreground">Volte mais tarde ou explore outras ofertas.</p>
          <a href="/deals" className="mt-4 inline-flex font-bold text-primary underline underline-offset-4">Ver ofertas</a>
        </div> : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map(({ product }: any) => <ProductCard key={product.id} id={product.id} slug={product.slug} categoryId={product.category_id} title={product.title} price={product.current_price} previousPrice={product.previous_price} discount={product.discount} image={product.images?.[0]} marketplace={product.marketplace_id || 'Marketplace'} rating={product.rating} reviewCount={product.review_count} affiliateUrl={product.affiliate_url} hasVideo={false} />)}
        </div>}
      </section>
    </main>
  );
}
