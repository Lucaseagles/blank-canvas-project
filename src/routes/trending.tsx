import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard } from "@/components/product/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Clock3, Heart, RefreshCw, Search } from "lucide-react";
import { CustomBreadcrumbs } from "@/components/layout/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { withConsumerRequestTimeout } from "@/lib/consumer-request-guard";

export const Route = createFileRoute("/trending")({
  head: () => ({
    meta: [
      { title: "Seu interesse recente — RUBI Eagles" },
      { name: "description", content: "Retome produtos com que você interagiu recentemente na RUBI Eagles." },
      { property: "og:title", content: "Seu interesse recente — RUBI Eagles" },
      { property: "og:description", content: "Retome produtos com que você interagiu recentemente na RUBI Eagles." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RecentInterestPage,
});

function RecentInterestPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let active = true;
    let authEventSeen = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      if (!active) return;
      setUserId(session?.user.id ?? null);
      setAuthReady(true);
    });
    void withConsumerRequestTimeout(
      supabase.auth.getSession(),
      "Não foi possível verificar sua sessão.",
    ).then(({ data, error }) => {
      if (!active || authEventSeen) return;
      if (error) {
        setUserId(null);
        setAuthReady(true);
        return;
      }
      setUserId(data.session?.user.id ?? null);
      setAuthReady(true);
    }).catch(() => {
      if (!active || authEventSeen) return;
      setUserId(null);
      setAuthReady(true);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const { data: products = [], isPending, isError, refetch } = useQuery({
    queryKey: ["consumer-recent-interest", userId],
    enabled: authReady && Boolean(userId),
    queryFn: () => withConsumerRequestTimeout((async () => {
      if (!userId) return [];
      const seventyTwoHoursAgo = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();
      const { data: events, error: eventsError } = await supabase
        .from("analytics_events")
        .select("product_id")
        .eq("user_id", userId)
        .in("event_type", ["PRODUCT_VIEW", "PRODUCT_CLICK", "ADD_FAVORITE"])
        .not("product_id", "is", null)
        .gte("created_at", seventyTwoHoursAgo)
        .order("created_at", { ascending: false })
        .limit(1000);
      if (eventsError) throw eventsError;

      const counts = new Map<string, number>();
      for (const event of events ?? []) {
        const productId = event.product_id;
        if (productId) counts.set(productId, (counts.get(productId) ?? 0) + 1);
      }
      const topIds = [...counts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 12)
        .map(([productId]) => productId);
      if (!topIds.length) return [];

      const { data: rows, error: productsError } = await supabase
        .from("products")
        .select("*, marketplaces(name), video_products(id)")
        .in("id", topIds)
        .not("status", "in", "(inactive,archived,deleted)");
      if (productsError) throw productsError;

      const byId = new Map((rows ?? []).map((product: any) => [product.id, product]));
      return topIds.flatMap((id) => {
        const product = byId.get(id) as any;
        if (!product) return [];
        return [{
          id: product.id,
          slug: product.slug,
          categoryId: product.category_id,
          title: product.title,
          price: product.current_price ?? product.price,
          previousPrice: product.previous_price,
          discount: product.discount,
          image: product.images?.[0] || "",
          marketplace: product.marketplaces?.name || "External",
          rating: product.rating,
          reviewCount: product.review_count,
          affiliateUrl: product.affiliate_url || null,
          hasVideo: Boolean(product.video_products?.length),
          isBestOffer: product.is_best_offer,
        }];
      });
    })(), "Seu interesse recente demorou para responder. Tente novamente."),
    retry: false,
    staleTime: 30_000,
  });

  return (
    <main className="container mx-auto max-w-7xl px-4 py-16 sm:py-20">
      <CustomBreadcrumbs items={[{ label: "Seu interesse recente", to: "/trending" }]} />
      <header className="mb-10 space-y-4">
        <Badge variant="outline" className="rounded-full border-primary/30 bg-primary/5 px-4 py-2 text-primary">
          <Clock3 className="mr-2 h-3.5 w-3.5" /> Histórico pessoal · últimas 72 horas
        </Badge>
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">Seu interesse recente</h1>
        <p className="max-w-2xl border-l-2 border-primary/20 pl-5 text-base leading-7 text-muted-foreground">
          Retome produtos com que você interagiu nas últimas 72 horas. Esta lista é pessoal e não representa um ranking global ou uma afirmação de popularidade.
        </p>
        <Link to="/history" className="inline-flex text-sm font-semibold text-primary hover:underline">Ver linha do tempo completa no Histórico</Link>
      </header>

      {!authReady ? (
        <div role="status" aria-label="Verificando sua sessão" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[...Array(4)].map((_, index) => <Skeleton key={index} className="aspect-[4/5] rounded-3xl" />)}
        </div>
      ) : !userId ? (
        <section className="rounded-3xl border border-dashed p-8 text-center sm:p-12">
          <Heart className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 text-xl font-black">Entre para acompanhar seu interesse</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Seu histórico pessoal fica disponível depois que você entra na sua conta. Você continua livre para explorar o Feed sem cadastro.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button asChild><Link to="/auth">Entrar na RUBI</Link></Button>
            <Button asChild variant="outline"><Link to="/feed"><Search className="mr-2 h-4 w-4" /> Explorar Feed</Link></Button>
          </div>
        </section>
      ) : isPending ? (
        <div role="status" aria-label="Carregando seu interesse recente" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[...Array(8)].map((_, index) => <Skeleton key={index} className="aspect-[4/5] rounded-3xl" />)}
        </div>
      ) : isError ? (
        <section role="alert" className="rounded-3xl border border-destructive/20 bg-destructive/5 p-8 text-center">
          <h2 className="font-bold">Não foi possível carregar seu histórico recente.</h2>
          <p className="mt-2 text-sm text-muted-foreground">Tente novamente. Seus outros espaços da RUBI continuam disponíveis.</p>
          <Button type="button" onClick={() => void refetch()} className="mt-5"><RefreshCw className="mr-2 h-4 w-4" /> Tentar novamente</Button>
        </section>
      ) : products.length ? (
        <section aria-label="Produtos com que você interagiu recentemente" className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {products.map((product: any) => <ProductCard key={product.id} {...product} />)}
        </section>
      ) : (
        <section className="rounded-3xl border border-dashed p-8 text-center sm:p-12">
          <Search className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-4 text-xl font-black">Ainda não há interações recentes</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Quando você visualizar, abrir ou favoritar produtos, eles poderão aparecer aqui por até 72 horas. Nenhuma interação é apresentada como venda ou compra confirmada.</p>
          <Button asChild className="mt-5"><Link to="/feed">Descobrir produtos</Link></Button>
        </section>
      )}
    </main>
  );
}
