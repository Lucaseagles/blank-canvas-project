import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { getRetailHubCatalog } from "@/lib/hub-catalog.functions";
import { supabase } from "@/integrations/supabase/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  images?: string[] | null;
  image?: string | null;
  marketplaces?: { name?: string | null } | null;
  rating?: number | null;
  review_count?: number | null;
  video_products?: unknown[] | null;
};

type SearchResult = {
  id: string;
  slug: string;
  title: string;
  price: number | undefined;
  previousPrice: number | null | undefined;
  image: string;
  marketplace: string;
  rating: number | null | undefined;
  reviewCount: number | null | undefined;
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

const normalizeSearch = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function mapSearchProduct(product: SearchProductRow): SearchResult {
  return {
    id: product.id,
    slug: product.slug || product.id,
    title: product.title,
    price: product.current_price ?? undefined,
    previousPrice: product.previous_price ?? undefined,
    image: product.images?.[0] || product.image || "",
    marketplace: product.marketplaces?.name || "Marketplace",
    rating: product.rating ?? undefined,
    reviewCount: product.review_count ?? undefined,
    hasVideo: Boolean(product.video_products?.length),
  };
}

export function InstantSearch() {
  const navigate = useNavigate();
  const getHubCatalog = useServerFn(getRetailHubCatalog);
  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [term, setTerm] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  React.useEffect(() => {
    const timeout = window.setTimeout(() => setTerm(input.trim()), 180);
    return () => window.clearTimeout(timeout);
  }, [input]);

  const { data: products = [], isFetching, isError } = useQuery<SearchResult[]>({
    queryKey: ["instant-consumer-search", term],
    enabled: open && term.length >= 2,
    staleTime: 30_000,
    gcTime: 2 * 60_000,
    queryFn: async () => {
      const normalized = normalizeSearch(term);
      const rpc = await supabase.rpc("search_products_fuzzy", { search_query: normalized });
      let rows: SearchProductRow[] | null = rpc.error ? null : (rpc.data as SearchProductRow[] | null);
      if (!rows) {
        const fallback = await supabase
          .from("products")
          .select("id,slug,category_id,title,current_price,previous_price,images,image,marketplaces(name),video_products(id),rating,review_count")
          .not("status", "in", "(inactive,archived,deleted)")
          .ilike("title", `%${term}%`)
          .limit(12);
        if (fallback.error) throw fallback.error;
        rows = (fallback.data || []) as SearchProductRow[];
      }
      return rows.slice(0, 12).map(mapSearchProduct);
    },
  });

  const { data: hubProducts = [], isFetching: isHubFetching, isError: isHubError } = useQuery<HubProduct[]>({
    queryKey: ["instant-rubi-store-catalog"],
    enabled: open && term.length >= 2,
    staleTime: 30_000,
    gcTime: 2 * 60_000,
    queryFn: () => getHubCatalog(),
    select: (items) => {
      const normalized = normalizeSearch(term);
      return items.filter((item) =>
        [item.title, item.description || "", item.category || ""]
          .join(" ")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .includes(normalized)
      ).slice(0, 8);
    },
  });

  const openSearch = () => {
    setInput("");
    setTerm("");
    setOpen(true);
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const value = input.trim();
    if (value) setTerm(value);
  };

  const loading = isFetching || isHubFetching;
  const failed = isError || isHubError;

  return (
    <>
      <div className="hidden md:block flex-1 max-w-2xl relative">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 pointer-events-none" />
        <Input
          aria-label="Abrir busca instantânea"
          placeholder="Buscar produtos, marcas e ofertas..."
          readOnly
          onFocus={openSearch}
          onClick={openSearch}
          className="pl-14 h-14 cursor-text bg-white/5 border-2 border-glass-border rounded-full focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:bg-white/10 font-bold text-sm"
        />
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Abrir busca instantânea"
        onClick={openSearch}
        className="md:hidden h-11 w-11 rounded-xl border border-glass-border"
      >
        <Search className="h-5 w-5" />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-0 left-0 translate-x-0 translate-y-0 h-[100dvh] w-full max-w-none rounded-none border-0 p-0 sm:top-[5vh] sm:left-[50%] sm:-translate-x-1/2 sm:translate-y-0 sm:h-[90vh] sm:max-w-5xl sm:rounded-3xl sm:border">
          <div className="flex h-full min-h-0 flex-col gap-0">
            <DialogHeader className="border-b border-border/70 px-4 pb-3 pt-[max(env(safe-area-inset-top),1rem)] text-left sm:px-6 sm:pt-6">
              <DialogTitle className="text-lg font-black">Busca instantânea</DialogTitle>
              <DialogDescription>Digite para ver sugestões e produtos sem sair da tela.</DialogDescription>
              <form onSubmit={submitSearch} className="relative mt-3 flex gap-2">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="O que você está procurando?"
                  aria-label="Pesquisar produtos"
                  autoComplete="off"
                  enterKeyHint="search"
                  className="h-14 rounded-2xl bg-muted/50 pl-12 pr-12 text-base"
                />
                {input && (
                  <Button type="button" variant="ghost" size="icon" aria-label="Limpar busca" onClick={() => { setInput(""); setTerm(""); inputRef.current?.focus(); }} className="absolute right-16 top-1/2 -translate-y-1/2">
                    <X className="h-4 w-4" />
                  </Button>
                )}
                <Button type="submit" className="h-14 rounded-2xl px-5">Buscar</Button>
              </form>
            </DialogHeader>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
              {term.length < 2 ? (
                <div className="flex min-h-40 items-center justify-center text-center text-sm text-muted-foreground">
                  Comece digitando pelo menos 2 letras. As sugestões aparecerão aqui.
                </div>
              ) : loading ? (
                <div role="status" className="py-10 text-center text-sm text-muted-foreground">Buscando produtos…</div>
              ) : failed ? (
                <div role="alert" className="py-10 text-center text-sm text-destructive">Não foi possível buscar agora. Tente novamente.</div>
              ) : products.length > 0 || hubProducts.length > 0 ? (
                <>
                  <p className="mb-4 text-sm text-muted-foreground">{products.length + hubProducts.length} resultado(s) encontrados</p>
                  {products.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
                      {products.map((product) => (
                        <Link key={product.id} to="/product/$slug" params={{ slug: product.slug }} onClick={() => setOpen(false)} className="group min-w-0 overflow-hidden rounded-2xl border border-border/70 bg-card transition-colors hover:border-primary/40 hover:bg-muted/30">
                          <div className="aspect-[4/5] overflow-hidden bg-muted">
                            {product.image ? <img src={product.image} alt={product.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]" /> : <div className="grid h-full place-items-center text-xs text-muted-foreground">Imagem indisponível</div>}
                          </div>
                          <div className="space-y-1 p-3">
                            <p className="line-clamp-2 text-sm font-semibold">{product.title}</p>
                            <p className="text-xs text-muted-foreground">{product.marketplace}</p>
                            {typeof product.price === "number" && <p className="text-sm font-black">R$ {product.price.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>}
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                  {hubProducts.length > 0 && (
                    <section aria-label="Resultados da RUBI Store" className="mt-6">
                      <h3 className="mb-3 text-sm font-black uppercase tracking-wide text-primary">RUBI Store</h3>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
                        {hubProducts.map((product) => (
                          <Link key={product.id} to="/hub-product/$productId" params={{ productId: product.id }} onClick={() => setOpen(false)} className="flex min-w-0 items-center gap-3 rounded-2xl border border-primary/20 bg-primary/[.04] p-3 transition-colors hover:bg-primary/10">
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">{product.image_url ? <img src={product.image_url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-[10px] text-muted-foreground">RUBI</div>}</div>
                            <div className="min-w-0 flex-1"><p className="line-clamp-2 text-sm font-bold">{product.title}</p><p className="mt-1 text-xs text-muted-foreground">{product.category || "RUBI Store"}</p><p className="mt-1 text-sm font-black">R$ {Number(product.retail_price).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p></div>
                          </Link>
                        ))}
                      </div>
                    </section>
                  )}
                </>
              ) : (
                <div className="py-10 text-center text-sm text-muted-foreground">Nenhum produto encontrado para “{term}”.</div>
              )}
              {term.length >= 2 && (
                <div className="mt-6 flex justify-center border-t border-border/60 pt-5">
                  <Button type="button" variant="outline" onClick={() => { setOpen(false); void navigate({ to: "/search", search: { q: term } }); }}>
                    Abrir busca completa e filtros
                  </Button>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
