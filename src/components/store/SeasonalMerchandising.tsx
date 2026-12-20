import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Sparkles } from "lucide-react";
import { getPublicSeasonalCollections, type PublicSeasonalCollection } from "@/lib/seasonal-merchandising.functions";

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function seasonalPalette(slug: string) {
  const key = slug.toLowerCase();
  if (key.includes("natal") || key.includes("christmas")) return {
    shell: "from-[#173b32] via-[#1f4b3d] to-[#6e263d]",
    accent: "text-[#f8df9b]",
    chip: "border-[#f8df9b]/35 bg-[#f8df9b]/10 text-[#fff0c4]",
  };
  if (key.includes("carnaval") || key.includes("carnival")) return {
    shell: "from-[#43206e] via-[#9a286e] to-[#e46b42]",
    accent: "text-[#ffe2a8]",
    chip: "border-white/30 bg-white/10 text-white",
  };
  return {
    shell: "from-[#42213d] via-[#74345e] to-[#b76c76]",
    accent: "text-[#ffe5d6]",
    chip: "border-white/30 bg-white/10 text-white",
  };
}

export function SeasonalMerchandising() {
  const load = useServerFn(getPublicSeasonalCollections);
  const query = useQuery({
    queryKey: ["public-seasonal-collections"],
    queryFn: () => load(),
    staleTime: 60_000,
    retry: 1,
  });
  if (!query.data?.length) return null;

  return <section aria-label="Campanhas sazonais RUBI" className="space-y-5">
    {query.data.map((collection: PublicSeasonalCollection) => {
      const palette = seasonalPalette(collection.slug);
      return <article key={collection.id} className={`relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br ${palette.shell} p-5 text-white shadow-[0_24px_70px_-38px_rgba(35,15,42,.65)] sm:p-8`}>
        {collection.image_url && <img src={collection.image_url} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-30 mix-blend-screen" />}
        <div className="absolute -right-16 -top-20 -z-10 h-64 w-64 rounded-full border border-white/15" />
        <div className="absolute -bottom-28 right-1/4 -z-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-black uppercase tracking-[.18em] ${palette.chip}`}><CalendarDays className="h-3.5 w-3.5" /> Edição especial RUBI</span>
            <h2 className={`mt-4 text-3xl font-black tracking-tight sm:text-4xl ${palette.accent}`}>{collection.title}</h2>
            {collection.description && <p className="mt-2 max-w-xl text-sm leading-6 text-white/85">{collection.description}</p>}
          </div>
          <Link to="/collections/$slug" params={{ slug: collection.slug }} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20">Explorar coleção <ArrowRight className="h-4 w-4" /></Link>
        </header>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {collection.items.slice(0, 4).map((item: PublicSeasonalCollection["items"][number]) => <Link key={item.id} to="/product/$slug" params={{ slug: item.slug }} className="group rounded-2xl border border-white/15 bg-black/10 p-3 backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-black/20">
            <div className="flex h-24 items-center justify-center overflow-hidden rounded-xl bg-white/10">{item.image_url ? <img src={item.image_url} alt="" loading="lazy" className="h-full w-full object-contain p-2" /> : <Sparkles className="h-7 w-7 text-white/75" />}</div>
            <h3 className="mt-3 line-clamp-2 min-h-10 text-xs font-bold leading-5 text-white">{item.title}</h3>
            <p className="mt-2 text-sm font-black text-white">{money(item.current_price)}</p>
          </Link>)}
        </div>
      </article>;
    })}
  </section>;
}
