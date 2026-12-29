import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { getRetailHubProduct } from "@/lib/hub-catalog.functions";
import { getHubProductVideos } from "@/lib/video.functions";
import { VideoPlayback } from "@/components/video/VideoPlayback";
import { toggleHubFavorite } from "@/lib/engagement.functions";
import { supabase } from "@/integrations/supabase/client";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { trackEvent } from "@/lib/analytics";
import { RUBI_EVENT, trackRubiEvent } from "@/lib/rubi-event-taxonomy";
import { Button } from "@/components/ui/button";
import { ArrowLeft,ArrowRight,PlayCircle,ShieldCheck,ShoppingBag } from "lucide-react";
import { RubiPreCheckout } from "@/components/store/RubiPreCheckout";
import { RubiMovementLanding } from "@/components/store/RubiMovementLanding";
import { RubiComplementarySuggestions } from "@/components/store/RubiComplementarySuggestions";
import { RubiProductStories } from "@/components/store/RubiProductStories";
import { RubiStoreActivityProof } from "@/components/store/RubiStoreActivityProof";
import { RubiEditorialDeadline } from "@/components/store/RubiEditorialDeadline";
import { currentRubiOrganicAttribution } from "@/lib/rubi-organic-campaigns";
import { getRubiEditorialSection } from "@/lib/rubi-editorial-context";
import { withConsumerRequestTimeout } from "@/lib/consumer-request-guard";

export const Route = createFileRoute("/hub-product/$productId")({
  component: HubProductDetail,
});

function isMissingHubFavoriteColumn(error: unknown): boolean {
  const message = error && typeof error === "object" && "message" in error
    ? String((error as { message?: unknown }).message ?? "")
    : String(error ?? "");
  return /hub_product_id/i.test(message)
    && /column|schema cache|could not find|does not exist/i.test(message);
}

const money = (price: number): string =>
  Number(price).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function HubProductDetail() {
  const { productId } = Route.useParams();
  const queryClient = useQueryClient();
  const getProduct = useServerFn(getRetailHubProduct);
  const fetchProductVideos = useServerFn(getHubProductVideos);
  const videosQuery = useQuery({
    queryKey: ["rubi-store-product-videos", productId],
    queryFn: () => withConsumerRequestTimeout(fetchProductVideos({ data: { productId, limit: 6 } }), "Os vídeos deste produto demoraram para responder."),
    enabled: !!productId,
    retry: false,
  });
  const query = useQuery({
    queryKey: ["rubi-store-product", productId],
    queryFn: () => withConsumerRequestTimeout(getProduct({ data: { productId } }), "Este produto da RUBI Store demorou para responder. Tente novamente."),
    retry: false,
  });
  const product = query.data;
  const toggleFavorite = useServerFn(toggleHubFavorite);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [favoriteUnavailable, setFavoriteUnavailable] = useState(false);
  const favoriteGeneration = useRef(0);
  const favoriteUserId = useRef<string | null>(null);

  useEffect(() => {
    if (!product?.id) return;
    let active = true;
    let authEventSeen = false;
    const syncFavoriteState = async (nextUserId: string | null) => {
      const generation = ++favoriteGeneration.current;
      favoriteUserId.current = nextUserId;
      setIsFavorited(false);
      setFavoriteUnavailable(false);
      setFavoriteBusy(false);
      if (!nextUserId) return;
      const { data, error } = await (supabase as any).from("favorites").select("id")
        .eq("user_id", nextUserId).eq("hub_product_id", product.id).maybeSingle();
      if (!active || generation !== favoriteGeneration.current) return;
      if (error) {
        if (isMissingHubFavoriteColumn(error)) setFavoriteUnavailable(true);
        else toast.error("Não foi possível carregar o estado dos seus favoritos.");
        return;
      }
      setIsFavorited(Boolean(data));
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      void syncFavoriteState(session?.user?.id ?? null);
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (active && !authEventSeen) void syncFavoriteState(error ? null : data.session?.user?.id ?? null);
    });

    return () => {
      active = false;
      favoriteGeneration.current += 1;
      subscription.unsubscribe();
    };
  }, [product?.id]);

  const handleToggleHubFavorite = async () => {
    if (favoriteUnavailable) return;
    const generation = favoriteGeneration.current;
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { toast.error("Entre na sua conta para salvar esta oferta."); return; }
    if (auth.user.id !== favoriteUserId.current) return;
    setFavoriteBusy(true);
    try {
      const result = await toggleFavorite({ data: { hubProductId: productId, expectedUserId: auth.user.id } });
      if (generation !== favoriteGeneration.current) return;
      setIsFavorited(result.favorited);
      void queryClient.invalidateQueries({ queryKey: ["favorites", auth.user.id] });
      toast.success(result.favorited ? "Oferta salva nos favoritos." : "Oferta removida dos favoritos.");
    } catch (error) {
      if (generation !== favoriteGeneration.current) return;
      if (isMissingHubFavoriteColumn(error)) {
        setFavoriteUnavailable(true);
        toast.error("Favoritos da RUBI Store aguardam a atualização do banco de dados.");
      } else {
        toast.error("Não foi possível atualizar seus favoritos.");
      }
    } finally {
      if (generation === favoriteGeneration.current) setFavoriteBusy(false);
    }
  };

  useEffect(() => {
    if (!product?.id) return;
    // Only validated editorial UTMs are eligible for campaign reporting.
    // They are not affiliate attribution or evidence of a paid purchase.
    const attribution = currentRubiOrganicAttribution(product.id);
    const source = attribution?.source ?? "rubi_store";
    const campaign = attribution?.campaign ?? null;
    void trackRubiEvent(RUBI_EVENT.PRODUCT_OFFER_VIEWED, {
      event_legacy_name: "RUBI_STORE_PRODUCT_VIEW",
      hub_product_id: product.id,
      catalog_type: "hub_product",
      source,
      utm_medium: attribution ? "organic_social" : null,
      utm_campaign: campaign,
      sales_status: "view_only",
      editorial_section_id: getRubiEditorialSection(product.id),
    }, { source });
  }, [product?.id]);

  return (
    <main className="min-h-screen px-4 pb-24 pt-32">
      <div className="mx-auto max-w-5xl space-y-6">
        <Button asChild variant="outline">
          <Link to="/hub-shop"><ArrowLeft className="mr-2 h-4 w-4" />Voltar à RUBI Store</Link>
        </Button>
        {query.isLoading && <p role="status" aria-label="Carregando produto RUBI Store">Carregando o produto...</p>}
        {query.isError && (
          <div role="alert" className="space-y-3 rounded-3xl border bg-card p-8">
            <h1 className="text-2xl font-bold">Produto indisponível</h1>
            <p className="text-muted-foreground">Não foi possível verificar os dados deste produto. Confira o link ou tente novamente.</p>
            <Button onClick={() => void query.refetch()}>Tentar novamente</Button>
          </div>
        )}
        {!query.isLoading && !query.isError && !product && (
          <div role="status" className="rounded-3xl border bg-card p-8">
            <h1 className="text-2xl font-bold">Oferta não disponível</h1>
            <p className="mt-2 text-muted-foreground">A oferta pode ter sido retirada ou o fornecedor está indisponível. Confira as outras opções na RUBI Store.</p>
          </div>
        )}
        {product && (
          <>
            <section aria-label="Apresentação do produto" className="overflow-hidden rounded-[2rem] border bg-card shadow-sm">
              <div className="grid gap-0 md:grid-cols-2">
                <div className="relative aspect-square bg-gradient-to-br from-muted to-muted/20">
                  {product.image_url ? <img src={product.image_url} alt={product.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center"><ShoppingBag className="h-24 w-24 text-muted-foreground/30" /></div>}
                  <span className="absolute left-5 top-5 rounded-full border bg-background/90 px-4 py-2 text-[10px] font-black uppercase tracking-widest shadow-sm backdrop-blur">RUBI Eagles · Store</span>
                </div>
                <div className="flex flex-col justify-center gap-5 p-6 sm:p-8 lg:p-10">
                  <p className="text-[11px] font-black uppercase tracking-[.2em] text-primary">{product.category || "Nossa seleção"}</p>
                  <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">{product.title}</h1>
                  {product.description && <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">{product.description}</p>}
                  <div className="rounded-2xl border bg-muted/30 p-4">
                    <p className="text-xs font-semibold text-muted-foreground">Preço de varejo cadastrado</p>
                    <p className="mt-1 text-3xl font-black">{money(product.retail_price)}</p>
                    <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary" /> Condições finais no checkout oficial do fornecedor.</p>
                  </div>
                  <Button type="button" variant="outline" disabled={favoriteBusy || favoriteUnavailable} onClick={() => void handleToggleHubFavorite()} className="min-h-12 rounded-xl">
                    <Heart className={`mr-2 h-4 w-4 ${isFavorited ? "fill-current text-primary" : ""}`} />
                    {favoriteUnavailable ? "Favoritos temporariamente indisponíveis" : isFavorited ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                  </Button>
                  {favoriteUnavailable && <p role="status" className="text-xs text-muted-foreground">A função de favoritos da RUBI Store será liberada neste ambiente após a atualização controlada do banco.</p>}
                  <a href="#rubi-purchase" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-black text-primary-foreground transition hover:opacity-90">Consultar compra e disponibilidade <ArrowRight className="ml-2 h-4 w-4"/></a>
                  <Link to="/videos" className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-primary hover:underline"><PlayCircle className="h-4 w-4"/> Explorar o feed de vídeos da RUBI</Link>
                </div>
              </div>
            </section>
            {videosQuery.data && videosQuery.data.length > 0 && (
              <section aria-label="Vídeos deste produto" className="space-y-4">
                <div><p className="text-xs font-black uppercase tracking-[.2em] text-primary">Video Commerce</p><h2 className="text-2xl font-black">Veja este produto em vídeo</h2></div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {videosQuery.data.map((video: any) => (
                    <article key={video.id} className="overflow-hidden rounded-2xl border bg-card">
                      <VideoPlayback src={video.playback_url || video.external_url || video.video_url || ""} poster={video.thumbnail_url} title={video.title} className="aspect-[9/16] w-full object-cover" />
                      <div className="p-3"><p className="font-semibold">{video.title}</p></div>
                    </article>
                  ))}
                </div>
              </section>
            )}
            <RubiStoreActivityProof productId={product.id} />
            <RubiEditorialDeadline productId={product.id} />
            <RubiProductStories productId={product.id} />
            <RubiMovementLanding productId={product.id} />
            <div id="rubi-purchase"><RubiPreCheckout product={product} returnTo={`/hub-product/${product.id}`} origin="store" /></div>
            <RubiComplementarySuggestions productId={product.id} />
          </>
        )}
      </div>
    </main>
  );
}
