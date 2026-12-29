import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Filter, Sparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductCard } from '@/components/product/ProductCard';
import { FilterDrawer } from '@/filters/FilterDrawer';
import { FilterEmptyState } from '@/filters/FilterEmptyState';
import { useFilters } from '@/filters/useFilters';

export const Route = createFileRoute('/products')({
  head: () => ({ meta: [{ title: 'Achadinhos — Descubra ofertas na RUBI Eagles' }, { name: 'description', content: 'Encontre produtos e ofertas de diferentes marketplaces, compare opções e descubra seus próximos achadinhos.' }] }),
  component: ProductsPage,
});

function ProductsPage() {
  const [showFilters, setShowFilters] = useState(false);
  const filters = useFilters('products');
  return <main data-rubi-page="products" aria-busy={filters.loading} className="container mx-auto max-w-7xl px-4 py-16 md:py-20">
    <header className="relative mb-10 overflow-hidden rounded-[2rem] border border-primary/15 bg-gradient-to-br from-[#eaf4ff] via-[#f4f8ff] to-[#dceaff] p-6 text-[#102b50] shadow-[0_24px_70px_-45px_rgba(16,43,80,.28)] dark:from-[#102b50] dark:via-[#081a32] dark:to-[#030a15] dark:text-[#eaf4ff] sm:p-9">
      <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-4">
          <Badge variant="outline" className="rounded-full border-current/20 bg-white/40 px-4 py-2 text-current dark:bg-white/5"><Sparkles className="mr-2 h-3.5 w-3.5" /> DESCOBERTAS RUBI</Badge>
          <h1 className="text-4xl font-black tracking-[-.055em] sm:text-6xl md:text-7xl">Achadinhos</h1>
          <p className="max-w-xl text-sm leading-6 opacity-75 sm:text-base">Ofertas, produtos e boas descobertas de diferentes marketplaces em um só lugar.</p>
        </div>
        <div className="rounded-2xl border border-current/15 bg-white/35 px-5 py-4 backdrop-blur dark:bg-white/5">
          <p className="text-xs font-semibold opacity-70">Produtos encontrados</p>
          <p className="mt-1 text-3xl font-black tabular-nums">{filters.totalResults.toLocaleString('pt-BR')}</p>
        </div>
      </div>
    </header>
    <div className="sticky top-20 z-40 mb-10 flex items-center gap-3 border-y border-glass-border bg-background/80 p-4 backdrop-blur-xl"><div className="flex flex-1 gap-3 overflow-x-auto"><Link to="/products" className="inline-flex min-h-[44px] items-center rounded-lg bg-primary px-4 text-sm font-black uppercase text-primary-foreground">Tudo</Link><Link to="/deals" className="inline-flex min-h-[44px] items-center rounded-lg px-4 text-sm font-black uppercase hover:bg-primary/5">Ofertas</Link><Link to="/trending" className="inline-flex min-h-[44px] items-center rounded-lg px-4 text-sm font-black uppercase hover:bg-primary/5">Tendências</Link></div><button type="button" onClick={() => setShowFilters(true)} className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-bold"><Filter className="h-4 w-4"/> Filtros {filters.activeFilterCount > 0 && `(${filters.activeFilterCount})`}</button></div>
    {filters.loading ? <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">{Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} className="aspect-[4/5] rounded-[2rem]"/>)}</div> : filters.error ? <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm"><p>{filters.error}</p><button type="button" onClick={() => void filters.retry()} className="mt-3 font-bold text-primary underline underline-offset-4">Tentar novamente</button></div> : filters.results.length ? <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">{filters.results.map((p: any) => <ProductCard key={p.id} id={p.id} slug={p.slug || ''} categoryId={p.category_id} title={p.title} price={p.current_price ?? 0} previousPrice={p.previous_price} discount={p.discount} image={p.images?.[0] || ''} marketplace={p.marketplaces?.name || 'External'} rating={p.rating} reviewCount={p.review_count} affiliateUrl={p.affiliate_url || null} isBestOffer={p.is_best_offer}/>)}</div> : <FilterEmptyState onClear={filters.clearFilters}/>} 
    <FilterDrawer isOpen={showFilters} onClose={() => setShowFilters(false)} filters={filters}/>
  </main>;
}
