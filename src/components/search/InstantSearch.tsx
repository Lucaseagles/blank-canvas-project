import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, type ProductCardProps } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type SearchProduct = {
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
  marketplaces?: { name?: string | null } | null;
  rating?: number | null;
  review_count?: number | null;
  affiliate_url?: string | null;
  video_products?: unknown[] | null;
};

function mapSearchProduct(product: SearchProduct): ProductCardProps {
  return {
    id: product.id,
    slug: product.slug || product.id,
    categoryId: product.category_id,
    title: product.title,
    price: product.current_price ?? product.price ?? undefined,
    previousPrice: product.previous_price,
    discount: product.discount,
    image: product.images?.[0] || product.image || "",
    marketplace: product.marketplaces?.name || "Marketplace",
    rating: product.rating,
    reviewCount: product.review_count,
    affiliateUrl: product.affiliate_url || null,
    hasVideo: Boolean(product.video_products?.length),
  };
}

export function InstantSearch() {
  const navigate = useNavigate();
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

  const { data: products = [], isFetching, isError } = useQuery<ProductCardProps[]>({
    queryKey: ["instant-consumer-search", term],
    enabled: open && term.length >= 2,
    staleTime: 30_000,
    gcTime: 2 * 60_000,
    queryFn: async () => {
      const normalized = term.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();
      const rpc = await supabase.rpc("search_products_fuzzy", { search_query: normalized });
      let rows: SearchProduct[] | null = rpc.error ? null : (rpc.data as SearchProduct[] | null);
      if (!rows) {
        const fallback = await supabase
          .from("products")
          .select("id,slug,category_id,title,current_price,price,previous_price,discount,images,image,marketplaces(name),video_products(id),rating,review_count,affiliate_url")
          .not("status", "in", "(inactive,archived,deleted)")
          .ilike("title", `%${term}%`)
          .limit(12);
        if (fallback.error) throw fallback.error;
        rows = (fallback.data || []) as SearchProduct[];
      }
      return rows.slice(0, 12).map(mapSearchProduct);
    },
  });

  const openSearch = (initialValue = "") => {
    setInput(initialValue);
    setTerm(initialValue.trim());
    setOpen(true);
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const value = input.trim();
    if (!value) return;
    setTerm(value);
    // Keep the instant panel open: the consumer can inspect results without
    // paying the cost of a route transition. The full search route remains
    // available as an explicit, secondary action below the live results.
  };

  return (
    <>
      <div className="hidden md:block flex-1 max-w-2xl relative">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 pointer-events-none" />
        <Input
          aria-label="Abrir busca instantânea"
          placeholder="Buscar produtos, marcas e ofertas..."
          readOnly
          onFocus={() => openSearch()}
          onClick={() => openSearch()}
          className="pl-14 h-14 cursor-text bg-white/5 border-2 border-glass-border rounded-full focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:bg-white/10 font-bold text-sm"
        />
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Abrir busca instantânea"
        onClick={() => openSearch()}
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
              ) : isFetching ? (
                <div role="status" className="py-10 text-center text-sm text-muted-foreground">Buscando produtos…</div>
              ) : isError ? (
                <div role="alert" className="py-10 text-center text-sm text-destructive">Não foi possível buscar agora. Tente novamente.</div>
              ) : products.length ? (
                <>
                  <p className="mb-4 text-sm text-muted-foreground">{products.length} resultado(s) encontrados</p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
                    {products.map((product) => <ProductCard key={product.id} {...product} />)}
                  </div>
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
