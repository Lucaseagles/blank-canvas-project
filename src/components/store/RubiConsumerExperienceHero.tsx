import { Link } from "@tanstack/react-router";
import { Search, ShoppingBag } from "lucide-react";

/**
 * Compact consumer entry: no decorative artwork, oversized hero or animated effects.
 * The catalog remains the visual focus of the page.
 */
export function RubiConsumerExperienceHero() {
  return (
    <section aria-labelledby="rubi-consumer-welcome" className="flex flex-col gap-4 border-b border-border/60 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 id="rubi-consumer-welcome" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Descubra
        </h1>
        <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
          Produtos e novidades para explorar.
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Link to="/search" aria-label="Buscar produtos" className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Search className="h-4 w-4" />
          <span>Buscar</span>
        </Link>
        <Link to="/hub-shop" aria-label="Abrir RUBI Store" className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ShoppingBag className="h-4 w-4" />
          <span>Loja</span>
        </Link>
      </div>
    </section>
  );
}
