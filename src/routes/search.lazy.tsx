import { createLazyFileRoute, Link } from '@tanstack/react-router';
import { Route as SearchRoute } from './search';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ProductCard } from '@/components/product/ProductCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search as SearchIcon, Sparkles, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { CustomBreadcrumbs } from '@/components/layout/Breadcrumbs';
import { trackEvent } from '@/lib/analytics';
import { useServerFn } from '@tanstack/react-start';
import { getRetailHubCatalog } from '@/lib/hub-catalog.functions';
import { ConsumerDemoShelf } from "@/components/store/ConsumerDemoShelf";

export const Route = createLazyFileRoute("/search")({ component: SearchPage });
type Product = any;
const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

function SearchPage() {
  const [hydratedAtMs, setHydratedAtMs] = useState<number | null>(null);
  useEffect(() => { setHydratedAtMs(Math.round(performance.now())); }, []);
  const getHubCatalog = useServerFn(getRetailHubCatalog);
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  useEffect(() => {
    let active = true;
    let authEventSeen = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      setUserId(session?.user.id ?? null);
      setAuthReady(true);
    });
    void supabase.auth.getUser().then(({ data }) => {
      if (active && !authEventSeen) { setUserId(data.user?.id ?? null); setAuthReady(true); }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);
  const search = SearchRoute.useSearch(); const [query, setQuery] = useState(search.q); const [activeQuery, setActiveQuery] = useState(search.q); const [category, setCategory] = useState('');
  const lastAppliedSearch = useRef(search.q);
  const [suggestionQuery, setSuggestionQuery] = useState(query);
  useEffect(() => {
    const timeout = window.setTimeout(() => setSuggestionQuery(query), 250);
    return () => window.clearTimeout(timeout);
  }, [query]);
  const [searchSubmission, setSearchSubmission] = useState<{ id: number; term: string; submittedByUserId: string | null; submittedWhileAuthReady: boolean } | null>(null); const [isClearingHistory, setIsClearingHistory] = useState(false); const [historyClearMessage, setHistoryClearMessage] = useState(''); const [historyClearError, setHistoryClearError] = useState('');
  const submissionSequence = useRef(0);
  const recordedSubmission = useRef(0); const [minPrice, setMinPrice] = useState(''); const [maxPrice, setMaxPrice] = useState(''); const [sort, setSort] = useState<'relevance' | 'price_asc' | 'price_desc'>('relevance'); const [source, setSource] = useState<'all' | 'marketplace' | 'rubi_store'>('all'); const [visibleResultLimit, setVisibleResultLimit] = useState(20);
  useEffect(() => {
    // Do not let the initial route-search sync overwrite text entered while the
    // page is hydrating. Only apply a real URL search change after mount.
    if (lastAppliedSearch.current === search.q) return;
    lastAppliedSearch.current = search.q;
    setQuery(search.q);
    setActiveQuery(search.q);
  }, [search.q]);
  useEffect(() => { setVisibleResultLimit(20); }, [activeQuery, category, minPrice, maxPrice, sort, source]);
  const { data: categories = [], isError: categoriesError, refetch: refetchCategories } = useQuery<{ id: string; name: string }[]>({ queryKey: ['search-active-categories'], queryFn: async () => { const { data, error } = await supabase.from('categories').select('id,name').eq('is_active', true).order('name'); if (error) throw error; return data || []; }, staleTime: 300_000 });
  const { data: suggestions = [], isError: suggestionsError, refetch: refetchSuggestions } = useQuery<string[]>({
    queryKey: ['search-suggestions', authReady, userId, suggestionQuery],
    queryFn: async () => {
      const q = normalize(suggestionQuery);
      if (q.length < 2) return [];
      const db = supabase as any;
      const historyPromise = authReady && userId
        ? db.from('search_history').select('query').eq('user_id', userId).ilike('query', q + '%').order('created_at', { ascending: false }).limit(5)
        : Promise.resolve({ data: [] as any[] });
      const catalogPromise = supabase.from('products').select('title').not('status', 'in', '(inactive,archived,deleted)').ilike('title', '%' + q + '%').limit(8);
      const [{ data: history, error: historyError }, { data: catalog, error: catalogError }] = await Promise.all([historyPromise, catalogPromise]);
      if (historyError) throw historyError;
      if (catalogError) throw catalogError;
      return Array.from(new Set([...(history || []).map((x: any) => x.query), ...(catalog || []).map((x: any) => x.title).filter(Boolean)])).slice(0, 8);
    },
    enabled: suggestionQuery.trim().length >= 2,
    staleTime: 30_000,
    gcTime: 2 * 60_000,
  });
  const { data: hubCatalog = [], isLoading: isHubLoading, isFetching: isHubFetching, isError: hubProductsError, refetch: refetchHubProducts } = useQuery<any[]>({ queryKey: ['search-hub-catalog'], queryFn: () => getHubCatalog(), enabled: source !== 'marketplace' && activeQuery.trim().length > 0, staleTime: 60_000, gcTime: 5 * 60_000 });
  const hubProducts = useMemo(() => {
    if (source === 'marketplace') return [];
    const q = normalize(activeQuery);
    let items = hubCatalog.filter((p: any) => !q || normalize([p.title, p.description || '', p.category || ''].join(' ')).includes(q));
    if (category) items = items.filter((p: any) => normalize(p.category || '') === normalize(categories.find(c => c.id === category)?.name || category));
    if (minPrice) items = items.filter((p: any) => Number(p.retail_price) >= Number(minPrice));
    if (maxPrice) items = items.filter((p: any) => Number(p.retail_price) <= Number(maxPrice));
    if (sort === 'price_asc') items.sort((a: any,b: any) => Number(a.retail_price)-Number(b.retail_price));
    if (sort === 'price_desc') items.sort((a: any,b: any) => Number(b.retail_price)-Number(a.retail_price));
    return items;
  }, [hubCatalog, activeQuery, category, minPrice, maxPrice, sort, source, categories]);
  const { data: marketplaceCatalog = [], isLoading, isFetching, isError: productsError, refetch: refetchProducts } = useQuery<Product[]>({ queryKey: ['search', activeQuery, source], queryFn: async () => { if (source === 'rubi_store') return []; const q = normalize(activeQuery); let result: any[] | null = null; if (q) { const rpc = await supabase.rpc('search_products_fuzzy', { search_query: q }); if (!rpc.error && rpc.data) result = rpc.data as any[]; } if (!result) { let request = supabase.from('products').select('*, marketplaces(name), video_products(id)').not('status', 'in', '(inactive,archived,deleted)'); if (q) request = request.ilike('title', `%${q}%`); const fallback = await request.limit(100); if (fallback.error) throw fallback.error; result = fallback.data || []; } return result.map((p: any) => ({ ...p, price: p.current_price ?? p.price, image: p.images?.[0] || p.image || '', marketplace: p.marketplaces?.name || 'External', affiliateUrl: p.affiliate_url || null, hasVideo: Boolean(p.video_products?.length) })); }, enabled: activeQuery.trim().length > 0, staleTime: 60_000, gcTime: 5 * 60_000 });
  const products = useMemo(() => {
    let items = marketplaceCatalog;
    if (category) items = items.filter(p => p.category_id === category);
    if (minPrice) items = items.filter(p => Number(p.price) >= Number(minPrice));
    if (maxPrice) items = items.filter(p => Number(p.price) <= Number(maxPrice));
    if (sort === 'price_asc') items = [...items].sort((a,b) => Number(a.price)-Number(b.price));
    if (sort === 'price_desc') items = [...items].sort((a,b) => Number(b.price)-Number(a.price));
    return items;
  }, [marketplaceCatalog, category, minPrice, maxPrice, sort]);
  const activeSuggestionSet = useMemo(() => new Set(suggestions.map(normalize)), [suggestions]);
  const submitSearch = (value: string) => {
    const term = value.trim();
    setActiveQuery(term);
    if (!term) return;
    submissionSequence.current += 1;
    setSearchSubmission({ id: submissionSequence.current, term, submittedByUserId: authReady ? userId : null, submittedWhileAuthReady: authReady });
  };
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    submitSearch(query);
  };
  useEffect(() => {
    if (!searchSubmission || searchSubmission.term !== activeQuery || isFetching || isHubFetching || productsError || hubProductsError || recordedSubmission.current === searchSubmission.id) return;
    recordedSubmission.current = searchSubmission.id;
    const resultCount = products.length + hubProducts.length;
    if (searchSubmission.submittedWhileAuthReady && searchSubmission.submittedByUserId) {
      const db = supabase as any;
      void db.from('search_history').insert({ user_id: searchSubmission.submittedByUserId, query: searchSubmission.term, result_count: resultCount }).then(({ error }: { error: unknown }) => {
        if (error) console.warn('Consumer search history could not be saved:', error);
      });
    }
    void trackEvent('SEARCH', { term: searchSubmission.term, query: searchSubmission.term, result_count: resultCount });
  }, [searchSubmission, activeQuery, isFetching, isHubFetching, productsError, hubProductsError, products, hubProducts]);
  const clearSearchHistory = async () => {
    if (!userId || isClearingHistory) return;
    setIsClearingHistory(true);
    setHistoryClearMessage('');
    setHistoryClearError('');
    try {
      const { error } = await supabase.from('search_history').delete().eq('user_id', userId);
      if (error) throw error;
      await refetchSuggestions();
      setHistoryClearMessage('Histórico de buscas limpo. Sugestões do catálogo continuam disponíveis.');
    } catch {
      setHistoryClearError('Não foi possível limpar seu histórico de buscas agora.');
    } finally {
      setIsClearingHistory(false);
    }
  };
  const clearFilters = () => { setCategory(''); setMinPrice(''); setMaxPrice(''); setSort('relevance'); setSource('all'); };
  const visibleProducts = products.slice(0, visibleResultLimit);
  const visibleHubProducts = hubProducts.slice(0, visibleResultLimit);
  return <div data-rubi-hydrated={hydratedAtMs === null ? "false" : "true"} data-rubi-hydration-ms={hydratedAtMs ?? undefined} className="container mx-auto max-w-7xl px-4 py-16 reveal-on-scroll"><CustomBreadcrumbs items={[{ label: 'Busca', to: '/search' }]} /><div className="mx-auto mb-12 max-w-4xl space-y-6 text-center"><Badge variant="outline" className="rounded-full border-primary/30 bg-primary/5 px-5 py-2 text-primary glass-surface"><Sparkles className="mr-2 h-3.5 w-3.5" />Busca Inteligente</Badge><h1 className="text-4xl font-black tracking-[-.05em] sm:text-5xl md:text-6xl">Encontre seu próximo achado</h1><form onSubmit={handleSearch} className="relative flex gap-2"><div className="relative flex-1"><SearchIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" /><Input aria-label="Buscar produtos e ofertas" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar produtos e ofertas..." className="h-16 rounded-2xl bg-white/5 pl-14 pr-6 text-lg" />{query.length >= 2 && suggestions.length > 0 && !activeSuggestionSet.has(normalize(query)) && <div className="absolute left-0 right-0 top-[4.5rem] z-50 overflow-hidden rounded-2xl border bg-background/95 p-2 text-left shadow-2xl backdrop-blur-xl">{suggestions.map(s => <button key={s} type="button" onClick={() => { setQuery(s); submitSearch(s); }} className="block w-full rounded-xl px-4 py-3 text-left text-sm font-medium hover:bg-primary/10">{s}</button>)}</div>}</div><Button type="submit" size="lg" className="h-16 rounded-2xl px-8 font-black uppercase">Buscar</Button></form>{userId && <div className="flex flex-wrap items-center justify-center gap-3"><Button type="button" variant="ghost" size="sm" disabled={isClearingHistory} onClick={() => void clearSearchHistory()}>{isClearingHistory ? 'Limpando histórico…' : 'Limpar histórico de buscas'}</Button>{historyClearMessage && <p role="status" className="text-xs text-muted-foreground">{historyClearMessage}</p>}{historyClearError && <p role="alert" className="text-xs text-destructive">{historyClearError}</p>}</div>}{suggestionsError && <div role="alert" className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm text-destructive"><span>Não foi possível carregar as sugestões de busca.</span><Button type="button" variant="outline" size="sm" onClick={() => void refetchSuggestions()}>Tentar novamente</Button></div>}</div><div className="mb-10 rounded-[1.75rem] border border-primary/10 bg-card/80 p-5 shadow-[0_16px_45px_-35px_rgba(40,20,35,.35)] backdrop-blur-xl"><div className="mb-4 flex items-center justify-between"><div className="flex items-center gap-2 font-black uppercase"><SlidersHorizontal className="h-4 w-4 text-primary" />Filtros</div><Button variant="ghost" size="sm" onClick={clearFilters}>Limpar <X className="ml-1 h-4 w-4" /></Button></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><select aria-label="Filtrar por categoria" value={category} onChange={e => setCategory(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="">Todas as categorias</option>{categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select><select aria-label="Filtrar por origem do catálogo" value={source} onChange={e => setSource(e.target.value as typeof source)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="all">Todas as origens</option><option value="marketplace">Marketplace</option><option value="rubi_store">RUBI Store</option></select><Input aria-label="Preço mínimo" type="number" min="0" value={minPrice} onChange={e => setMinPrice(e.target.value)} placeholder="Preço mínimo" /><Input aria-label="Preço máximo" type="number" min="0" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="Preço máximo" /><select aria-label="Ordenar resultados" value={sort} onChange={e => setSort(e.target.value as typeof sort)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="relevance">Relevância</option><option value="price_asc">Menor preço</option><option value="price_desc">Maior preço</option></select></div></div>{categoriesError && <div role="alert" className="mb-6 rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">Não foi possível carregar as categorias. <Button type="button" variant="outline" size="sm" className="ml-2" onClick={() => void refetchCategories()}>Tentar novamente</Button></div>}{isLoading ? <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">{[...Array(8)].map((_,i)=><div key={i} className="space-y-4"><Skeleton className="aspect-square w-full rounded-2xl" /><Skeleton className="h-6 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>)}</div> : productsError ? <section role="alert" className="rounded-3xl border border-dashed p-10 text-center text-muted-foreground"><p>Não foi possível concluir sua busca agora. Seus filtros continuam disponíveis.</p><Button type="button" className="mt-4 rounded-xl" onClick={() => void refetchProducts()}>Tentar novamente</Button></section> : products.length ? <div className="space-y-8"><div className="text-muted-foreground"><strong className="text-foreground">{products.length + hubProducts.length}</strong> resultado(s) no total para “{activeQuery}” · Marketplace: {products.length}</div><div className="grid grid-cols-2 gap-6 lg:grid-cols-4">{visibleProducts.map(product=><ProductCard key={product.id} id={product.id} slug={product.slug||''} categoryId={product.category_id} title={product.title} price={product.price} previousPrice={product.previous_price} discount={product.discount} image={product.image} marketplace={product.marketplace} rating={product.rating} reviewCount={product.review_count} affiliateUrl={product.affiliateUrl} hasVideo={product.hasVideo} />)}</div>{products.length > visibleResultLimit && <div className="flex justify-center"><Button type="button" variant="outline" onClick={() => setVisibleResultLimit(limit => limit + 20)}>Mostrar mais produtos do Marketplace</Button></div>}</div>  : !isLoading && activeQuery && products.length === 0 && source !== 'rubi_store' ? <div className="rounded-3xl border border-dashed p-6 text-center text-sm text-muted-foreground">Nenhum resultado no Marketplace para “{activeQuery}”.</div> : !activeQuery ? <div className="py-20 text-center text-muted-foreground"><SearchIcon className="mx-auto mb-4 h-14 w-14 opacity-40" /><p>Digite algo para começar sua descoberta.</p></div> : null}{activeQuery && (hubProducts.length > 0 || isHubLoading || hubProductsError || source === 'rubi_store') && <section className="mt-10 space-y-5" aria-label="Resultados da RUBI Store"><div className="flex items-center justify-between gap-3"><div><h2 className="text-2xl font-black">RUBI Store</h2><p className="text-sm text-muted-foreground">Ofertas publicadas e verificadas no catálogo oficial.</p></div><Link to="/hub-shop" className="text-sm font-semibold text-primary hover:underline">Ver loja completa</Link></div>{isHubLoading ? <div role="status" className="text-sm text-muted-foreground">Buscando ofertas da RUBI Store…</div> : hubProductsError ? <div role="alert" className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive">Não foi possível carregar a RUBI Store agora. <Button type="button" variant="outline" size="sm" className="ml-2" onClick={() => void refetchHubProducts()}>Tentar novamente</Button></div> : hubProducts.length ? <div className="space-y-6"><div className="grid grid-cols-2 gap-6 lg:grid-cols-4">{visibleHubProducts.map((product: any) => <Link key={product.id} to="/hub-product/$productId" params={{ productId: product.id }} className="group overflow-hidden rounded-2xl border bg-card transition hover:-translate-y-1 hover:shadow-lg"><div className="aspect-[4/5] overflow-hidden bg-muted">{product.image_url ? <img src={product.image_url} alt={product.title} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-[1.03]" /> : <div className="flex h-full items-center justify-center text-muted-foreground">RUBI Store</div>}</div><div className="space-y-2 p-4"><p className="text-xs font-bold uppercase tracking-wide text-primary">{product.category || "RUBI Store"}</p><h3 className="line-clamp-2 font-bold">{product.title}</h3><p className="text-lg font-black">R$ {Number(product.retail_price).toLocaleString('pt-BR',{minimumFractionDigits:2})}</p><span className="text-xs font-semibold text-primary">Ver oferta e condições →</span></div></Link>)}</div>{hubProducts.length > visibleResultLimit && <div className="flex justify-center"><Button type="button" variant="outline" onClick={() => setVisibleResultLimit(limit => limit + 20)}>Mostrar mais ofertas da RUBI Store</Button></div>}</div> : <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">Nenhuma oferta encontrada na RUBI Store para “{activeQuery}”.</div>}</section>}<div className="mt-12"><ConsumerDemoShelf area="search" /></div></div>;
}
