import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import * as Icons from "lucide-react";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { trackDiscoveryEvent } from "@/lib/analytics";
import type { Category } from "@/lib/supabase/categories";

export function CategoryStrip() {
  const { data: categories, isLoading, isError, refetch } = useQuery({
    queryKey: ["categories", "root", "active"],
    queryFn: async (): Promise<Category[]> => {
      const { data, error } = await supabase
        .from("categories")
        .select("id,name,slug,icon,image_url,color,parent_id,display_order,is_active,created_at")
        .eq("is_active", true)
        .is("parent_id", null)
        .order("display_order", { ascending: true })
        .order("name");
      if (error) throw error;
      return (data ?? []) as unknown as Category[];
    },
  });

  if (isLoading) return (
    <div role="status" aria-label="Carregando categorias" className="w-full border-b border-glass-border bg-background/50 py-6">
      <div className="mx-auto flex max-w-7xl gap-5 overflow-hidden px-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex shrink-0 flex-col items-center gap-3">
            <div className="h-16 w-16 animate-pulse rounded-2xl bg-muted" />
            <div className="h-3 w-20 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );

  if (isError && !categories?.length) return (
    <div className="flex items-center justify-center gap-3 border-b border-glass-border bg-background/50 px-4 py-5">
      <p role="alert" className="text-sm text-destructive">Não foi possível carregar as categorias.</p>
      <button type="button" onClick={() => void refetch()} className="text-sm font-semibold text-primary underline underline-offset-4">
        Tentar novamente
      </button>
    </div>
  );

  if (!categories?.length) return null;

  return (
    <div className="w-full overflow-hidden border-b border-glass-border bg-background/50 py-6 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-5 overflow-x-auto px-4 scrollbar-hide">
        <div className="flex min-w-max items-center gap-5">
          {categories.map((cat) => {
            const Icon = (Icons as unknown as Record<string, typeof Icons.Package>)[cat.icon || "Package"] || Icons.Package;
            return (
              <Link key={cat.id} to="/category/$slug" params={{ slug: cat.slug }} onClick={() => { void trackDiscoveryEvent("recommendation_click", { destination: "category", category_id: cat.id, category_slug: cat.slug }); }} className="rubi-category-tile group flex shrink-0 flex-col items-center gap-3">
                <div className="rubi-category-tile__icon flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-muted/30 transition-all group-hover:scale-105 group-hover:border-primary/40">
                  {cat.image_url ? <img src={cat.image_url} alt="" className="h-full w-full object-cover" /> : <Icon className="h-7 w-7 text-primary" />}
                </div>
                <span className="w-24 text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground group-hover:text-foreground line-clamp-1">{cat.name}</span>
              </Link>
            );
          })}
          <a href="/categories" onClick={() => { void trackDiscoveryEvent("recommendation_click", { destination: "all_categories" }); }} className="group flex shrink-0 flex-col items-center gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-dashed border-primary/30 bg-primary/5 transition-all group-hover:scale-105">
              <ArrowRight className="h-6 w-6 text-primary" />
            </div>
            <span className="w-24 text-center text-[10px] font-bold uppercase tracking-widest text-primary">Ver todas</span>
          </a>
        </div>
      </div>
    </div>
  );
}
