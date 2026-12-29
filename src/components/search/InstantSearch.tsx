import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, X, SlidersHorizontal, Grid3X3, Play, ShoppingBag, Sparkles, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { getRetailHubCatalog } from "@/lib/hub-catalog.functions";
import { getPublicSearchSynonyms } from "@/lib/admin-search-synonyms.functions";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { withConsumerRequestTimeout } from "@/lib/consumer-request-guard";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type SearchProductRow = {
  id: string;
  slug?: string | null;
  category_id?: string | null;
  title: string;
  current_price?: number | null;
  price?: number | null;
  previous_price?: number | null;
  discount?: number | null;
  images?: string[] | null;
  image?: string | null;
  marketplace?: string | null;
  marketplaces?: { name?: string | null } | null;
  rating?: number | null;
  review_count?: number | null;
  affiliate_url?: string | null;
  video_products?: unknown[] | null;
};

type SearchProduct = SearchProductRow & {
  price: number | null;
  image: string;
  marketplace: string;
  affiliateUrl: string | null;
  hasVideo: boolean;
};

type HubProduct = {
  id: string;
  title: string;
  image_url: string | null;
  retail_price: number;
  category: string | null;
  description?: string | null;
};

type Category = { id: string; name: string };
type SearchSynonymPair = { term: string; synonym: string };
type SearchSource = "all" | "marketplace" | "rubi_store";
type SearchSort = "relevance" | "price_asc" | "price_desc";

const normalizeSearch = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

function mapSearchProduct(product: SearchProductRow): SearchProduct {
  return {
    ...product,
    price: product.current_price ?? product.price ?? null,
    image: product.images?.[0] || product.image || "",
    marketplace: product.marketplaces?.name || product.marketplace || "Marketplace",
    affiliateUrl: product.affiliate_url || null,
    hasVideo: Boolean(product.video_products?.length),
  };
}

function formatPrice(value: number) {
  return value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

type InstantSearchProps = {
  initialOpen?: boolean;
  initialQuery?: string;
};

export function InstantSearch({ initialOpen = false, initialQuery = "" }: InstantSearchProps) {
  const navigate = useNavigate();
  const getHubCatalog = useServerFn(getRetailHubCatalog);
  const getSearchSynonyms = useServerFn(getPublicSearchSynonyms);
  const [open, setOpen] = React.useState(initialOpen);
  const [input, setInput] = React.useState(initialQuery);
  const [term, setTerm] = React.useState(initialQuery.trim());
  const [category, setCategory] = React.useState("");
  const [minPrice, setMinPrice] = React.useState("");
  const [maxPrice, setMaxPrice] = React.useState("");
  const [source, setSource] = React.useState<SearchSource>("all");
  const [sort, setSort] = React.useState<SearchSort>("relevance");
  const [visibleLimit, setVisibleLimit] = React.useState(20);
  const [userId, setUserId] = React.useState<string | null>(null);
  const [authReady, setAuthReady] = React.useState(false);
  const [isClearingHistory, setIsClearingHistory] = React.useState(false);
  const [historyMessage, setHistoryMessage] = React.useState("");
  const [historyError, setHistoryError] = React.useState("");
  const [pendingHistoryTerm, setPendingHistoryTerm] = React.useState<{ term: string; submittedByUserId: string | null; submittedWhileAuthReady: boolean } | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  React.useEffect(() => {
    if (initialQuery.trim()) {
      setInput(initialQuery);
      setTerm(initialQuery.trim());
    }
  }, [initialQuery]);

  React.useEffect(() => {
    let active = true;
    let authEventSeen = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      setUserId(session?.user.id ?? null);
      setAuthReady(true);
    });
    void withConsumerRequestTimeout(
      supabase.auth.getUser(),
      "A verificação da sua sessão demorou para responder.",
    ).then(({ data }) => {
      if (active && !authEventSeen) {
        setUserId(data.user?.id ?? null);
        setAuthReady(true);
      }
    }).catch(() => {
      if (active && !authEventSeen) {
        setUserId(null);
        setAuthReady(true);
      }
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  React.useEffect(() => {
    const timeout = window.setTimeout(() => setTerm(input.trim()), 180);
    return () => window.clearTimeout(timeout);
  }, [input]);

  React.useEffect(() => {
    setVisibleLimit(20);
  }, [term, category, minPrice, maxPrice, source, sort]);

  const { data: categories = [], isError: categoriesError, refetch: refetchCategories } = useQuery<Category[]>({
    queryKey: ["instant-search-categories"],
    queryFn: () => withConsumerRequestTimeout((async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("id,name")
        .eq("is_active", true)
        .order("name");
      if (error) throw error;
      return data || [];
    })(), "As categorias demoraram para responder."),
    enabled: open,
    retry: false,
    staleTime: 5 * 60_000,
  });

  const { data: searchSynonyms = [] } = useQuery<SearchSynonymPair[]>({
    queryKey: ["public-search-synonyms"],
    queryFn: () => withConsumerRequestTimeout(getSearchSynonyms(), "A configuração de busca demorou para responder."),
    enabled: open,
    retry: false,
    staleTime: 5 * 60_000,
  });
  const expandedSearchTerms = React.useMemo(() => {
    const query = normalizeSearch(term);
    const terms = new Set(query ? [query] : []);
    for (const pair of searchSynonyms) {
      const primary = normalizeSearch(pair.term);
      const alternate = normalizeSearch(pair.synonym);
      if (query && (primary === query || alternate === query)) {
        terms.add(primary);
        terms.add(alternate);
      }
    }
    return Array.from(terms).filter(Boolean);
  }, [term, searchSynonyms]);
  const synonymCacheKey = expandedSearchTerms.join("|");

  const { data: suggestions = [], isError: suggestionsError, refetch: refetchSuggestions } = useQuery<string[]>({
    queryKey: ["instant-search-suggestions", authReady, userId, normalizeSearch(term)],
    queryFn: () => withConsumerRequestTimeout((async () => {
      const q = normalizeSearch(term);
      if (q.length < 2) return [];
      const db = supabase as any;
      const historyPromise = authReady && userId
        ? db.from("search_history").select("query").eq("user_id", userId).ilike("query", q + "%").order("created_at", { ascending: false }).limit(5)
        : Promise.resolve({ data: [] as any[], error: null });
      const catalogPromise = supabase
        .from("products")
        .select("title")
        .not("status", "in", "(inactive,archived,deleted)")
        .ilike("title", "%" + q + "%")
        .limit(8);
      const [{ data: history, error: historyError }, { data: catalog, error: catalogError }] = await Promise.all([historyPromise, catalogPromise]);
      if (historyError) throw historyError;
      if (catalogError) throw catalogError;
      return Array.from(new Set([
        ...(history || []).map((item: { query: string }) => item.query),
        ...(catalog || []).map((item) => item.title).filter(Boolean),
        ...searchSynonyms.flatMap((pair) => {
          const primary = normalizeSearch(pair.term);
          const alternate = normalizeSearch(pair.synonym);
          return primary.startsWith(q) || alternate.startsWith(q) ? [pair.term, pair.synonym] : [];
        }),
      ])).slice(0, 8);
    })(), "As sugestões demoraram para responder."),
    enabled: open && term.length >= 2,
    retry: false,
    staleTime: 30_000,
    gcTime: 2 * 60_000,
  });

  const { data: marketplaceCatalog = [], isLoading: marketplaceLoading, isFetching: marketplaceFetching, isError: marketplaceError, refetch: refetchMarketplace } = useQuery<SearchProduct[]>({
    queryKey: ["instant-consumer-search", term, synonymCacheKey],
    enabled: open && term.length >= 2 && source !== "rubi_store",
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    queryFn: () => withConsumerRequestTimeout((async () => {
      const normalized = normalizeSearch(term);
      const rpc = await supabase.rpc("search_products_fuzzy", { search_query: normalized });
      let rows: SearchProductRow[] | null = rpc.error ? null : (rpc.data as SearchProductRow[] | null);
      if (!rows) {
        const fallback = await supabase
          .from("products")
          .select("id,slug,category_id,title,current_price,previous_price,discount,images,marketplaces(name),video_products(id),rating,review_count,affiliate_url")
          .not("status", "in", "(inactive,archived,deleted)")
          .ilike("title", `%${term}%`)
          .limit(100);
        if (fallback.error) throw fallback.error;
        rows = (fallback.data || []) as SearchProductRow[];
      }
      return rows.map(mapSearchProduct);
    })(), "A busca do Marketplace demorou para responder."),
    retry: false,
  });

  const { data: hubCatalog = [], isLoading: hubLoading, isFetching: hubFetching, isError: hubError, refetch: refetchHub } = useQuery<HubProduct[]>({
    queryKey: ["instant-rubi-store-catalog"],
    enabled: open && term.length >= 2 && source !== "marketplace",
    queryFn: () => withConsumerRequestTimeout(getHubCatalog(), "A busca da RUBI Store demorou para responder."),
    retry: false,
    staleTime: 60_000,
    gcTime: 5 * 60_000,
  });

  const filteredMarketplace = React.useMemo(() => {
    let items = [...marketplaceCatalog];
    if (category) items = items.filter((item) => item.category_id === category);
    if (minPrice) items = items.filter((item) => Number(item.price) >= Number(minPrice));
    if (maxPrice) items = items.filter((item) => Number(item.price) <= Number(maxPrice));
    if (sort === "price_asc") items.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "price_desc") items.sort((a, b) => Number(b.price) - Number(a.price));
    return items;
  }, [marketplaceCatalog, category, minPrice, maxPrice, sort]);

  const filteredHub = React.useMemo(() => {
    if (source === "marketplace") return [];
    let items = hubCatalog.filter((item) => {
      const q = normalizeSearch(term);
      const searchable = normalizeSearch([item.title, item.description || "", item.category || ""].join(" "));
      return !q || expandedSearchTerms.some((candidate) => searchable.includes(candidate));
    });
    if (category) {
      const categoryName = categories.find((item) => item.id === category)?.name || category;
      items = items.filter((item) => normalizeSearch(item.category || "") === normalizeSearch(categoryName));
    }
    if (minPrice) items = items.filter((item) => Number(item.retail_price) >= Number(minPrice));
    if (maxPrice) items = items.filter((item) => Number(item.retail_price) <= Number(maxPrice));
    if (sort === "price_asc") items.sort((a, b) => Number(a.retail_price) - Number(b.retail_price));
    if (sort === "price_desc") items.sort((a, b) => Number(b.retail_price) - Number(a.retail_price));
    return items;
  }, [hubCatalog, term, category, minPrice, maxPrice, sort, source, categories, expandedSearchTerms]);

  const loading = (source !== "rubi_store" && (marketplaceLoading || marketplaceFetching))
    || (source !== "marketplace" && (hubLoading || hubFetching));
  const failed = (source !== "rubi_store" && marketplaceError) || (source !== "marketplace" && hubError);
  const totalResults = filteredMarketplace.length + filteredHub.length;
  const normalizedSuggestions = React.useMemo(() => new Set(suggestions.map(normalizeSearch)), [suggestions]);

  const submitSearch = (value = input) => {
    const nextTerm = value.trim();
    setInput(nextTerm);
    setTerm(nextTerm);
    setPendingHistoryTerm(nextTerm ? { term: nextTerm, submittedByUserId: authReady ? userId : null, submittedWhileAuthReady: authReady } : null);
    setHistoryMessage("");
    setHistoryError("");
    inputRef.current?.focus();
  };

  React.useEffect(() => {
    if (!pendingHistoryTerm || pendingHistoryTerm.term !== term || loading || failed) return;
    const submittedTerm = pendingHistoryTerm.term;
    setPendingHistoryTerm(null);
    const resultCount = filteredMarketplace.length + filteredHub.length;
    void trackEvent("SEARCH", { term: submittedTerm, query: submittedTerm, result_count: resultCount });
    if (pendingHistoryTerm.submittedWhileAuthReady && pendingHistoryTerm.submittedByUserId) {
      const db = supabase as any;
      void db.from("search_history").insert({
        user_id: pendingHistoryTerm.submittedByUserId,
        query: submittedTerm,
        result_count: resultCount,
      }).then(({ error }: { error: unknown }) => {
        if (error) console.warn("Consumer search history could not be saved:", error);
        else void refetchSuggestions();
      });
    }
  }, [pendingHistoryTerm, term, loading, failed, filteredMarketplace.length, filteredHub.length, refetchSuggestions]);

  const clearSearchHistory = async () => {
    if (!userId || isClearingHistory) return;
    setIsClearingHistory(true);
    setHistoryMessage("");
    setHistoryError("");
    try {
      const db = supabase as any;
      const { error } = await db.from("search_history").delete().eq("user_id", userId);
      if (error) throw error;
      await refetchSuggestions();
      setHistoryMessage("Histórico de buscas limpo. Sugestões do catálogo continuam disponíveis.");
    } catch {
      setHistoryError("Não foi possível limpar seu histórico de buscas agora.");
    } finally {
      setIsClearingHistory(false);
    }
  };

  const clearFilters = () => {
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSource("all");
    setSort("relevance");
  };

  const clearSearch = () => {
    setInput("");
    setTerm("");
    setPendingHistoryTerm(null);
    inputRef.current?.focus();
  };

  const openSearch = () => {
    setInput("");
    setTerm("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSource("all");
    setSort("relevance");
    setOpen(true);
  };

  // The standalone /search route contains only this dialog. Closing it must
  // return consumers to a real page instead of leaving an empty route behind.
  const closeSearch = () => {
    setOpen(false);
    if (initialOpen) void navigate({ to: "/", replace: true });
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      closeSearch();
      return;
    }
    setOpen(true);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    submitSearch();
  };

  const visibleMarketplace = filteredMarketplace.slice(0, visibleLimit);
  const visibleHub = filteredHub.slice(0, visibleLimit);

  return (
    <>
      {!initialOpen && (
        <>
          <div className="relative hidden w-full max-w-2xl flex-1 md:block">
            <Search className="pointer-events-none absolute left-6 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Abrir busca instantânea"
              placeholder="Buscar produtos, marcas e ofertas..."
              readOnly
              onFocus={openSearch}
              onClick={openSearch}
              className="h-14 cursor-text rounded-full border-2 border-glass-border bg-white/5 pl-14 text-sm font-bold focus-visible:bg-white/10 focus-visible:ring-2 focus-visible:ring-primary/40"
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Abrir busca instantânea"
            onClick={openSearch}
            className="h-11 w-11 rounded-xl border border-glass-border md:hidden"
          >
            <Search className="h-5 w-5" />
          </Button>
        </>
      )}
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="left-0 top-0 h-[100dvh] w-full max-w-none translate-x-0 translate-y-0 overflow-hidden rounded-none border-0 p-0 sm:left-1/2 sm:top-[3vh] sm:h-[94vh] sm:max-w-6xl sm:-translate-x-1/2 sm:translate-y-0 sm:rounded-3xl sm:border">
          <div className="flex h-full min-h-0 flex-col">
            <DialogHeader className="shrink-0 border-b border-border/70 px-4 pb-3 pt-[max(env(safe-area-inset-top),1rem)] text-left sm:px-6 sm:pt-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Badge variant="outline" className="mb-2 rounded-full border-primary/30 bg-primary/5 text-primary">Busca inteligente</Badge>
                  <DialogTitle className="text-xl font-black sm:text-2xl">Encontre seu próximo achado</DialogTitle>
                  <DialogDescription>Buscar produtos e ofertas sem sair da tela. Digite para ver sugestões e resultados instantaneamente.</DialogDescription>
                </div>
                <Button type="button" variant="ghost" size="icon" aria-label={initialOpen ? "Voltar ao início" : "Fechar busca"} onClick={closeSearch}><X className="h-5 w-5" /></Button>
              </div>
              <form onSubmit={handleSubmit} className="relative mt-3 flex gap-2">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Buscar produtos e ofertas..."
                  aria-label="Buscar produtos e ofertas"
                  autoComplete="off"
                  enterKeyHint="search"
                  className="h-14 min-w-0 rounded-2xl bg-muted/50 pl-12 pr-12 text-base"
                />
                {input && <Button type="button" variant="ghost" size="icon" aria-label="Limpar busca" onClick={clearSearch} className="absolute right-[5.7rem] top-1/2 -translate-y-1/2"><X className="h-4 w-4" /></Button>}
                <Button type="submit" className="h-14 shrink-0 rounded-2xl px-5">Buscar</Button>
              </form>
              {input.trim().length >= 2 && suggestions.length > 0 && !normalizedSuggestions.has(normalizeSearch(input)) && (
                <div className="mt-2 max-h-36 overflow-y-auto rounded-xl border bg-background p-1 shadow-xl" aria-label="Sugestões de busca">
                  {suggestions.map((suggestion) => (
                    <button key={suggestion} type="button" onClick={() => submitSearch(suggestion)} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-primary/10">{suggestion}</button>
                  ))}
                </div>
              )}
              {suggestionsError && input.trim().length >= 2 && <div role="alert" className="mt-2 flex items-center gap-2 text-xs text-destructive">Não foi possível carregar as sugestões. <Button type="button" variant="outline" size="sm" onClick={() => void refetchSuggestions()}>Tentar novamente</Button></div>}
              {userId && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Button type="button" variant="ghost" size="sm" disabled={isClearingHistory} onClick={() => void clearSearchHistory()}>{isClearingHistory ? "Limpando histórico…" : "Limpar histórico de buscas"}</Button>
                  {historyMessage && <p role="status" className="text-xs text-muted-foreground">{historyMessage}</p>}
                  {historyError && <p role="alert" className="text-xs text-destructive">{historyError}</p>}
                </div>
              )}
            </DialogHeader>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
              <section className="mb-5 rounded-2xl border border-primary/10 bg-card/80 p-4 shadow-sm" aria-label="Filtros da busca">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-black uppercase"><SlidersHorizontal className="h-4 w-4 text-primary" />Filtros</div>
                  <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>Limpar <X className="ml-1 h-4 w-4" /></Button>
                </div>
                <div className="grid grid-cols-2 gap-2 lg:grid-cols-5">
                  <select aria-label="Filtrar por categoria" value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 min-w-0 rounded-xl border border-input bg-background px-2 text-sm">
                    <option value="">Todas as categorias</option>
                    {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                  <select aria-label="Filtrar por origem do catálogo" value={source} onChange={(event) => setSource(event.target.value as SearchSource)} className="h-11 min-w-0 rounded-xl border border-input bg-background px-2 text-sm">
                    <option value="all">Todas as origens</option>
                    <option value="marketplace">Marketplace</option>
                    <option value="rubi_store">RUBI Store</option>
                  </select>
                  <Input aria-label="Preço mínimo" type="number" min="0" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} placeholder="Preço mínimo" className="h-11 min-w-0" />
                  <Input aria-label="Preço máximo" type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="Preço máximo" className="h-11 min-w-0" />
                  <select aria-label="Ordenar resultados" value={sort} onChange={(event) => setSort(event.target.value as SearchSort)} className="col-span-2 h-11 min-w-0 rounded-xl border border-input bg-background px-2 text-sm lg:col-span-1">
                    <option value="relevance">Relevância</option>
                    <option value="price_asc">Menor preço</option>
                    <option value="price_desc">Maior preço</option>
                  </select>
                </div>
                {categoriesError && <div role="alert" className="mt-3 flex flex-wrap items-center gap-2 text-xs text-destructive">Não foi possível carregar as categorias. <Button type="button" variant="outline" size="sm" onClick={() => void refetchCategories()}>Tentar novamente</Button></div>}
              </section>

              {term.length < 2 ? (
                <section className="space-y-6" aria-label="Explore a RUBI Eagles">
                  <div className="rounded-3xl border border-primary/15 bg-gradient-to-br from-primary/[.10] via-card to-card p-5 sm:p-7">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <Badge variant="outline" className="mb-2 border-primary/30 bg-primary/5 text-primary"><Sparkles className="mr-1 h-3 w-3" /> DESCOBERTA RUBI</Badge>
                        <h3 className="text-xl font-black sm:text-2xl">Explore e descubra</h3>
                        <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">Ainda não sabe o que procurar? Navegue por categorias, ofertas, vídeos e produtos da RUBI Store.</p>
                      </div>
                      <Link to="/categories" onClick={() => setOpen(false)} className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-primary hover:underline">Ver todas as categorias <ArrowRight className="h-4 w-4" /></Link>
                    </div>
                    <div className="mt-5">
                      <p className="mb-3 text-xs font-black uppercase tracking-[.16em] text-muted-foreground">Explore por categoria</p>
                      {categories.length > 0 ? (
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                          {categories.slice(0, 8).map((item) => (
                            <button key={item.id} type="button" onClick={() => { setCategory(item.id); submitSearch(item.name); }} className="flex min-h-14 items-center gap-2 rounded-2xl border bg-background/85 px-3 py-3 text-left text-sm font-bold transition-colors hover:border-primary/40 hover:bg-primary/5">
                              <Grid3X3 className="h-4 w-4 shrink-0 text-primary" /><span className="line-clamp-2">{item.name}</span><ArrowRight className="ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">As categorias publicadas aparecerão aqui assim que estiverem disponíveis.</p>
                      )}
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Link to="/deals" onClick={() => setOpen(false)} className="group flex min-h-28 items-center gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-primary/[.04]">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><ShoppingBag className="h-5 w-5" /></span>
                      <span className="min-w-0 flex-1"><strong className="block text-sm">Ofertas e achadinhos</strong><span className="mt-1 block text-xs text-muted-foreground">Descubra oportunidades disponíveis.</span></span><ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
                    </Link>
                    <Link to="/videos" onClick={() => setOpen(false)} className="group flex min-h-28 items-center gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-primary/[.04]">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Play className="h-5 w-5" /></span>
                      <span className="min-w-0 flex-1"><strong className="block text-sm">Vídeos de descobertas</strong><span className="mt-1 block text-xs text-muted-foreground">Veja produtos em contexto.</span></span><ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
                    </Link>
                    <Link to="/hub-shop" onClick={() => setOpen(false)} className="group flex min-h-28 items-center gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-primary/[.04]">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Sparkles className="h-5 w-5" /></span>
                      <span className="min-w-0 flex-1"><strong className="block text-sm">RUBI Store</strong><span className="mt-1 block text-xs text-muted-foreground">Conheça a loja e suas coleções.</span></span><ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
                    </Link>
                    <Link to="/trending" onClick={() => setOpen(false)} className="group flex min-h-28 items-center gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-primary/[.04]">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Sparkles className="h-5 w-5" /></span>
                      <span className="min-w-0 flex-1"><strong className="block text-sm">Em alta na RUBI</strong><span className="mt-1 block text-xs text-muted-foreground">Explore tendências e novidades.</span></span><ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </section>
              ) : loading ? (
                <div role="status" aria-label="Carregando resultados da busca" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {Array.from({ length: 8 }, (_, index) => <div key={index} className="space-y-3"><Skeleton className="aspect-[4/5] w-full rounded-2xl" /><Skeleton className="h-4 w-4/5" /><Skeleton className="h-4 w-2/5" /></div>)}
                </div>
              ) : failed ? (
                <section role="alert" className="rounded-2xl border border-dashed p-8 text-center text-sm text-destructive">
                  <p>Não foi possível concluir sua busca agora. Seus filtros continuam disponíveis.</p>
                  <div className="mt-3 flex justify-center gap-2">
                    {source !== "rubi_store" && <Button type="button" variant="outline" onClick={() => void refetchMarketplace()}>Tentar Marketplace novamente</Button>}
                    {source !== "marketplace" && <Button type="button" variant="outline" onClick={() => void refetchHub()}>Tentar RUBI Store novamente</Button>}
                  </div>
                </section>
              ) : totalResults > 0 ? (
                <>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                    <p><strong className="text-foreground">{totalResults}</strong> resultado(s) para “{term}”</p>
                    <p>Marketplace: {filteredMarketplace.length} · RUBI Store: {filteredHub.length}</p>
                  </div>
                  {visibleMarketplace.length > 0 && (
                    <section aria-label="Resultados do Marketplace" className="mb-7">
                      <h3 className="mb-3 text-sm font-black uppercase tracking-wide">Marketplace</h3>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
                        {visibleMarketplace.map((product) => (
                          <ProductCard key={product.id} id={product.id} slug={product.slug || ""} categoryId={product.category_id} title={product.title} price={product.price} previousPrice={product.previous_price} discount={product.discount} image={product.image} marketplace={product.marketplace} rating={product.rating} reviewCount={product.review_count} affiliateUrl={product.affiliateUrl} hasVideo={product.hasVideo} />
                        ))}
                      </div>
                      {filteredMarketplace.length > visibleLimit && <div className="mt-4 flex justify-center"><Button type="button" variant="outline" onClick={() => setVisibleLimit((limit) => limit + 20)}>Mostrar mais produtos do Marketplace</Button></div>}
                    </section>
                  )}
                  {visibleHub.length > 0 && (
                    <section aria-label="Resultados da RUBI Store" className="mb-7">
                      <div className="mb-3 flex items-center justify-between gap-3"><h3 className="text-sm font-black uppercase tracking-wide text-primary">RUBI Store</h3><Link to="/hub-shop" onClick={() => setOpen(false)} className="text-xs font-semibold text-primary hover:underline">Ver loja completa</Link></div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
                        {visibleHub.map((product) => (
                          <Link key={product.id} to="/hub-product/$productId" params={{ productId: product.id }} onClick={() => setOpen(false)} className="flex min-w-0 items-center gap-3 rounded-2xl border border-primary/20 bg-primary/[.04] p-3 transition-colors hover:bg-primary/10">
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">{product.image_url ? <img src={product.image_url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-[10px] text-muted-foreground">RUBI</div>}</div>
                            <div className="min-w-0 flex-1"><p className="line-clamp-2 text-sm font-bold">{product.title}</p><p className="mt-1 text-xs text-muted-foreground">{product.category || "RUBI Store"}</p><p className="mt-1 text-sm font-black">R$ {formatPrice(Number(product.retail_price))}</p></div>
                          </Link>
                        ))}
                      </div>
                      {filteredHub.length > visibleLimit && <div className="mt-4 flex justify-center"><Button type="button" variant="outline" onClick={() => setVisibleLimit((limit) => limit + 20)}>Mostrar mais ofertas da RUBI Store</Button></div>}
                    </section>
                  )}
                </>
              ) : (
                <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">Nenhum produto encontrado para “{term}”. Experimente outro termo ou ajuste os filtros.</div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
