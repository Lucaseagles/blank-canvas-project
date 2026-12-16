import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";

/** Compact consumer entry; product content stays visually dominant. */
export function RubiConsumerExperienceHero() {
  return (
    <section aria-labelledby="rubi-consumer-welcome" className="flex flex-col gap-3 border-b border-border/60 pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 id="rubi-consumer-welcome" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Feed de descoberta</h1>
        <p className="mt-1 text-sm text-muted-foreground">Produtos e novidades para explorar.</p>
      </div>
      <Link to="/search" search={{ q: "" }} aria-label="Buscar produtos" className="inline-flex h-10 w-fit items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Search className="h-4 w-4" />
        <span>Buscar</span>
      </Link>
    </section>
  );
}
