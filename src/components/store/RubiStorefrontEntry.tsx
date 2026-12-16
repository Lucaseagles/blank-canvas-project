import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

/** Official retail storefront shortcut; audience boundaries and destinations stay unchanged. */
export function RubiStorefrontEntry({ audience = "consumer" }: { audience?: "consumer" | "merchant" | "partner" }) {
  const details = {
    consumer: { title: "Loja RUBI", description: "Explore a vitrine oficial." },
    merchant: { title: "Conhecer loja oficial", description: "Os preços de atacado continuam exclusivos do painel lojista." },
    partner: { title: "Vitrine oficial RUBI", description: "Para divulgar com atribuição e comissão, utilize seus links autorizados no portal." },
  }[audience];

  return (
    <Link to="/hub-shop" className="group flex min-h-12 items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-foreground">{details.title}</span>
        {audience !== "consumer" && <span className="mt-0.5 block text-xs text-muted-foreground">{details.description}</span>}
      </span>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  );
}
