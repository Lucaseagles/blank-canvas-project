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
      return <article key={collection.id} className={`relative isolate overflow-hidden rounded-[1.5rem] bg-gradient-to-br ${palette.shell} p-4 text-white shadow-[0_24px_70px_-38px_rgba(35,15,42,.65)] sm:rounded-[2rem] sm:p-8`}>
        {collection.image_url && <img src={collection.image_url} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-30 mix-blend-screen" />}
        <div className="absolute -right-12 -top-14 -z-10 h-48 w-48 rounded-full border border-white/15 sm:-right-16 sm:-top-20 sm:h-64 sm:w-64" />
        <div className="absolute -bottom-20 right-1/4 -z-10 h-48 w-48 rounded-full bg-white/10 blur-3xl sm:-bottom-28 sm:h-72 sm:w-72" />
        <header className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <div className="min-w-0 max-w-2xl">
            <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-black uppercase tracking-[.18em] ${palette.chip}`}><CalendarDays className="h-3.5 w-3.5" /> Edição especial RUBI</span>
            <h2 className={`mt-3 break-words text-2xl font-black leading-tight tracking-tight sm:mt-4 sm:text-4xl ${palette.accent}`}>{collection.title}</h2>
            {collection.description && <p className="mt-2 max-w-xl text-[13px] leading-5 text-white/85 sm:text-sm sm:leading-6">{collection.description}</p>}
          </div>
          <Link to="/collections/$slug" params={{ slug: collection.slug }} className="inline-flex min-h-11 w-full min-w-0 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-3 text-xs font-bold text-white backdrop-blur transition hover:bg-white/20 sm:w-auto sm:px-4 sm:text-sm">Explorar coleção <ArrowRight className="h-4 w-4" /></Link>
        </header>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-4 sm:gap-3">
          {collection.items.slice(0, 4).map((item: PublicSeasonalCollection["items"][number]) => <Link key={item.id} to="/product/$slug" params={{ slug: item.slug }} className="group min-w-0 rounded-xl border border-white/15 bg-black/10 p-2.5 backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-black/20 sm:rounded-2xl sm:p-3">
            <div className="flex h-20 items-center justify-center overflow-hidden rounded-lg bg-white/10 sm:h-24 sm:rounded-xl">{item.image_url ? <img src={item.image_url} alt="" loading="lazy" className="h-full w-full object-contain p-2" /> : <Sparkles className="h-7 w-7 text-white/75" />}</div>
            <h3 className="mt-2 line-clamp-2 min-h-9 break-words text-[11px] font-bold leading-4 text-white sm:mt-3 sm:min-h-10 sm:text-xs sm:leading-5">{item.title}</h3>
            <p className="mt-1 text-xs font-black text-white sm:mt-2 sm:text-sm">{money(item.current_price)}</p>
          </Link>)}
        </div>
      </article>;
    })}
  </section>;
}
