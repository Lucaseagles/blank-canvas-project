import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

/** Official retail storefront shortcut; audience boundaries and destinations stay unchanged. */
export function RubiStorefrontEntry({ audience = "consumer" }: { audience?: "consumer" | "merchant" | "partner" }) {
  const title = {
    consumer: "Loja RUBI",
    merchant: "Conhecer loja oficial",
    partner: "Vitrine oficial RUBI",
  }[audience];

  return (
    <Link to="/hub-shop" className="group flex min-h-12 items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span className="min-w-0 flex-1 text-sm font-medium text-foreground">{title}</span>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  );
}
