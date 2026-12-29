import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getFavorites, removeHubFavorite as removeHubFavoriteAction } from "@/lib/engagement.functions";
import { SavedVideosSection } from "@/components/video/SavedVideosSection";
import { ProductCard } from "@/components/product/ProductCard";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Heart, LockKeyhole, Search, Sparkles, Trash2 } from "lucide-react";
import { ConsumerDemoShelf } from "@/components/store/ConsumerDemoShelf";
import { withConsumerRequestTimeout } from "@/lib/consumer-request-guard";

export const Route = createFileRoute("/favorites")({
  head: () => ({
    meta: [
      { title: "Favoritos — RUBI Eagles" },
      { name: "description", content: "Guarde produtos que você gostou e volte para comparar as oportunidades com calma." },
    ],
  }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [sessionError, setSessionError] = useState(false);
  const getFavsFn = useServerFn(getFavorites);
  const removeHubFavoriteFn = useServerFn(removeHubFavoriteAction);
  const [removingHubId, setRemovingHubId] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const currentUserIdRef = useRef<string | null>(null);

  const removeHubFavorite = async (hubProductId: string) => {
    const initiatingUserId = userId;
    if (!initiatingUserId) return;
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user || auth.user.id !== initiatingUserId) return;
    setRemovingHubId(hubProductId);
    setRemoveError(null);
    try {
      await removeHubFavoriteFn({ data: { hubProductId, expectedUserId: initiatingUserId } });
      const { data: currentAuth } = await supabase.auth.getUser();
      if (!currentAuth.user || currentAuth.user.id !== initiatingUserId) return;
    } catch {
      if (currentUserIdRef.current === initiatingUserId) { setRemoveError("Não foi possível remover este favorito. Tente novamente."); setRemovingHubId(null); }
      return;
    }

    try {
      const refreshResult = await refetch();
      if (refreshResult.isError && currentUserIdRef.current === initiatingUserId) {
        setRemoveError("Favorito removido, mas não foi possível atualizar a lista. Atualize a página.");
      }
    } finally {
      if (currentUserIdRef.current === initiatingUserId) setRemovingHubId(null);
    }
  };

  useEffect(() => {
    let mounted = true;
    let authEventSeen = false;
    const applySession = (nextUserId: string | null) => {
      if (!mounted) return;
      const previousUserId = currentUserIdRef.current;
      currentUserIdRef.current = nextUserId;
      if (previousUserId && previousUserId !== nextUserId) {
        void queryClient.removeQueries({ queryKey: ["favorites", previousUserId] });
        setRemovingHubId(null);
        setRemoveError(null);
      }
      setUserId(nextUserId);
      setSessionReady(true);
    };
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      setSessionError(false);
      applySession(session?.user?.id ?? null);
    });
    void withConsumerRequestTimeout(
      supabase.auth.getSession(),
      "Não foi possível verificar sua sessão. Tente novamente.",
    ).then(({ data, error }) => {
      if (mounted && !authEventSeen) {
        setSessionError(Boolean(error));
        applySession(error ? null : data.session?.user?.id ?? null);
      }
    }).catch(() => {
      if (mounted && !authEventSeen) {
        setSessionError(true);
        applySession(null);
      }
    });
    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [queryClient]);

  const { data: favorites, isLoading, isError, refetch } = useQuery({
    queryKey: ["favorites", userId],
    queryFn: () => withConsumerRequestTimeout((async () => {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user || auth.user.id !== userId) return [];
      return getFavsFn({ data: { expectedUserId: userId } });
    })(), "Seus favoritos demoraram para responder. Tente novamente."),
    retry: false,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    enabled: !!userId,
  });

  return (
    <main className="min-h-screen bg-background pb-20 pt-24">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        <header className="relative overflow-hidden rounded-[2rem] border border-[#7db8f5]/25 bg-gradient-to-br from-[#eaf4ff] via-[#f4f8ff] to-[#dceaff] p-7 text-[#102b50] shadow-[0_24px_70px_-45px_rgba(16,43,80,.28)] sm:p-10">
          <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-[#8bbcf2]/30 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#397fc5]/20 bg-white/70 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.18em] text-[#245b91]">
                <Sparkles className="h-3.5 w-3.5" /> Sua seleção pessoal
              </span>
              <h1 className="mt-5 text-4xl font-black tracking-[-.05em] sm:text-5xl">Seus favoritos</h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#496783] sm:text-base">
                Guarde o que chamou sua atenção, compare com calma e volte quando estiver pronto para decidir.
              </p>
            </div>
            <Button asChild className="h-12 rounded-xl bg-[#174a7e] px-5 font-bold text-white hover:bg-[#10365f]">
              <Link to="/feed">Continuar descobrindo <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </header>

        <SavedVideosSection />
        {removeError && <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{removeError}</p>}

        {!sessionReady ? (
          <div role="status" aria-label="Verificando sua conta" className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => <div key={index} className="aspect-[4/5] animate-pulse rounded-3xl border bg-muted/50" />)}
          </div>
        ) : sessionError ? (
          <section role="alert" className="mx-auto max-w-2xl rounded-3xl border border-destructive/30 bg-destructive/5 p-8 text-center">
            <h2 className="text-xl font-black">Não foi possível verificar sua conta</h2>
            <p className="mt-2 text-sm text-muted-foreground">Sua seleção não foi alterada. Tente novamente para carregar seus favoritos.</p>
            <Button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl">Tentar novamente</Button>
          </section>
        ) : !userId ? (
          <section className="mx-auto max-w-2xl rounded-3xl border border-dashed border-primary/30 bg-card p-8 text-center sm:p-12">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary"><LockKeyhole className="h-7 w-7" /></div>
            <h2 className="mt-5 text-2xl font-black tracking-tight">Seus favoritos acompanham sua conta</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Você pode explorar a RUBI sem cadastro. Entre ou crie sua conta gratuita para guardar produtos e acessar sua seleção em outras visitas.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild className="h-11 rounded-xl"><Link to="/register" search={{ audience: "consumer", returnTo: "/favorites" }}>Criar conta gratuita</Link></Button>
              <Button asChild variant="outline" className="h-11 rounded-xl"><Link to="/auth" search={{ audience: "consumer", returnTo: "/favorites" }}>Já tenho conta</Link></Button>
            </div>
          </section>
        ) : isLoading ? (
          <div role="status" aria-label="Carregando favoritos" className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => <div key={index} className="aspect-[4/5] animate-pulse rounded-3xl border bg-muted/50" />)}
          </div>
        ) : isError ? (
          <section className="rounded-3xl border border-dashed p-10 text-center">
            <p className="font-semibold">Não conseguimos carregar seus favoritos agora.</p>
            <Button onClick={() => void refetch()} className="mt-4 rounded-xl">Tentar novamente</Button>
          </section>
        ) : favorites?.length ? (
          <section aria-label="Produtos favoritos" className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {favorites.map((product: any) => product.hubProduct ? (
              <article key={`hub:${product.id}`} className="group relative overflow-hidden rounded-2xl border bg-card shadow-sm">
                <Link to="/hub-product/$productId" params={{ productId: product.id }} className="block">
                  <div className="aspect-[4/5] overflow-hidden bg-muted">
                    {product.image ? <img src={product.image} alt={product.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading="lazy" /> : <div className="flex h-full items-center justify-center text-muted-foreground">RUBI Store</div>}
                  </div>
                  <div className="space-y-2 p-4">
                    <p className="text-[10px] font-black uppercase tracking-wider text-primary">RUBI Store</p>
                    <h2 className="line-clamp-2 font-bold">{product.title}</h2>
                    <p className="text-lg font-black">R$ {Number(product.price).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
                  </div>
                </Link>
                <Button type="button" variant="secondary" size="icon" className="absolute right-3 top-3 h-10 w-10 rounded-full shadow-md" aria-label={`Remover ${product.title} dos favoritos`} title="Remover dos favoritos" aria-busy={removingHubId === product.id} disabled={removingHubId !== null} onClick={() => void removeHubFavorite(product.id)}><Trash2 className="h-4 w-4" /></Button>
              </article>
            ) : <ProductCard key={product.id} {...product} />)}
          </section>
        ) : (
          <section className="rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center sm:px-12">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary"><Heart className="h-7 w-7" /></div>
            <h2 className="mt-5 text-2xl font-black tracking-tight">Sua seleção começa aqui</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Quando encontrar um produto interessante, toque no coração para guardá-lo aqui e comparar as opções depois.</p>
            <Button asChild className="mt-6 rounded-xl"><Link to="/search" search={{ q: "" }}><Search className="mr-2 h-4 w-4" /> Explorar produtos</Link></Button>
          </section>
        )}
        <ConsumerDemoShelf area="favorites" />
      </div>
    </main>
  );
}
