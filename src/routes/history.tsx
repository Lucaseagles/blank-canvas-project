import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Clock3, Trash2, ArrowLeft, PlayCircle, Sparkles, Compass } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ConsumerDemoShelf } from "@/components/store/ConsumerDemoShelf";
import { getRetailHubHistoryProducts } from "@/lib/hub-catalog.functions";
import { getPersonalHistoryEvents } from "@/lib/engagement.functions";

export const Route = createFileRoute('/history')({
  head: () => ({
    meta: [
      { title: 'Histórico de navegação — RUBI Eagles' },
      { name: 'description', content: 'Revise os produtos e vídeos que você descobriu recentemente.' },
    ],
  }),
  component: HistoryPage,
});

const HISTORY_REQUEST_TIMEOUT_MS = 15_000;

function withHistoryTimeout<T>(request: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const controller = new AbortController();
  let timeoutId: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      controller.abort();
      reject(new Error("O histórico demorou demais para responder."));
    }, HISTORY_REQUEST_TIMEOUT_MS);
  });
  return Promise.race([request(controller.signal), timeout]).finally(() => clearTimeout(timeoutId));
}

type Item = {
  key: string;
  product?: any;
  hubProduct?: any;
  video?: any;
  hubProductId?: string;
  viewedAt: string;
  videoId?: string;
};

function metadataString(metadata: unknown, key: string): string | undefined {
  if (!metadata || Array.isArray(metadata) || typeof metadata !== 'object') return undefined;
  const value = (metadata as Record<string, unknown>)[key];
  return typeof value === 'string' ? value : undefined;
}

function videoIdFromMetadata(metadata: unknown) {
  if (!metadata || Array.isArray(metadata) || typeof metadata !== 'object') return undefined;
  return metadataString(metadata, 'video_id');
}

function isMissingHistoryHubProductColumn(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: unknown; message?: unknown };
  const message = String(candidate.message ?? "");
  return /hub_product_id/i.test(message)
    && (candidate.code === "42703" || candidate.code === "PGRST204"
      || /(?:column|schema cache|could not find|does not exist)/i.test(message));
}

async function isCurrentHistoryUser(expectedUserId: string): Promise<boolean> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session?.user.id === expectedUserId;
}

async function getHistory(expectedUserId: string, signal: AbortSignal): Promise<Item[]> {
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!auth.user || auth.user.id !== expectedUserId) return [];

  const db = supabase as any;
  const readHidden = (includeHubProduct: boolean) => db
    .from('hidden_from_recently_viewed')
    .select(includeHubProduct ? 'product_id,hub_product_id,video_id' : 'product_id,video_id')
    .eq('user_id', auth.user.id)
    .abortSignal(signal);
  let hiddenResult = await readHidden(true);
  if (isMissingHistoryHubProductColumn(hiddenResult.error)) {
    // The connected schema can lag the existing hub-history migration.
    // Keep Marketplace/video history usable without pretending hub hide-state exists.
    hiddenResult = await readHidden(false);
  }
  const { data: hidden, error: hiddenError } = hiddenResult;
  if (hiddenError) throw hiddenError;
  if (!(await isCurrentHistoryUser(expectedUserId))) return [];

  const hiddenProducts = new Set((hidden || []).map((item: any) => item.product_id).filter(Boolean));
  const hiddenHubProducts = new Set((hidden || []).map((item: any) => item.hub_product_id).filter(Boolean));
  const hiddenVideos = new Set((hidden || []).map((item: any) => item.video_id).filter(Boolean));

  const { data: clientEvents, error: analyticsError } = await supabase
    .from('analytics_events')
    .select('id,event_type,event_name,product_id,created_at,metadata')
    .eq('user_id', auth.user.id)
    .in('event_type', ['PRODUCT_VIEW', 'PRODUCT_OFFER_VIEWED', 'product_offer_viewed', 'RUBI_STORE_PRODUCT_VIEW', 'RUBI_STORY_VIEWED', 'VIDEO_START', 'VIDEO_PROGRESS', 'video_start', 'video_complete'])
    .order('created_at', { ascending: false })
    .limit(500)
    .abortSignal(signal);

  let events = clientEvents ?? [];
  if (analyticsError) {
    // Older connected projects may not yet have the personal SELECT grant/policy.
    // Fall back only for PostgreSQL permission failures; all other query errors stay visible.
    if (analyticsError.code !== "42501") throw analyticsError;
    events = await getPersonalHistoryEvents({ data: { expectedUserId } });
  }
  if (!(await isCurrentHistoryUser(expectedUserId))) return [];

  const seen = new Set<string>();
  const items: Item[] = [];

  for (const event of events || []) {
    const videoId = videoIdFromMetadata(event.metadata);
    const hubProductId = metadataString(event.metadata, 'hub_product_id')
      ?? (metadataString(event.metadata, 'catalog_type') === 'hub_product' ? event.product_id ?? undefined : undefined);
    const legacyProductId = hubProductId ? undefined : event.product_id ?? undefined;
    const key = videoId
      ? `video:${videoId}`
      : hubProductId
        ? `hub-product:${hubProductId}`
        : legacyProductId
          ? `product:${legacyProductId}`
          : '';

    if (!key || seen.has(key)) continue;
    if (videoId ? hiddenVideos.has(videoId) : hubProductId ? hiddenHubProducts.has(hubProductId) : hiddenProducts.has(legacyProductId)) continue;

    seen.add(key);
    items.push({
      key,
      viewedAt: event.created_at,
      ...(videoId ? { videoId } : {}),
      ...(hubProductId ? { hubProductId } : {}),
    });
  }

  const productIds = items
    .filter((item) => item.key.startsWith('product:'))
    .map((item) => item.key.slice(8));
  const hubProductIds = items.flatMap((item) => item.hubProductId ? [item.hubProductId] : []);
  const videoIds = items.flatMap((item) => (item.videoId ? [item.videoId] : []));

  if (productIds.length) {
    const { data, error: productsError } = await supabase
      .from('products')
      .select('*, marketplaces(name), video_products(id)')
      .in('id', productIds)
      .abortSignal(signal);
    if (productsError) throw productsError;
    if (!(await isCurrentHistoryUser(expectedUserId))) return [];
    const byId = new Map((data || []).map((product: any) => [product.id, product]));
    for (const item of items) {
      if (item.key.startsWith('product:')) item.product = byId.get(item.key.slice(8));
    }
  }

  if (hubProductIds.length) {
    const hubProducts = await getRetailHubHistoryProducts({ data: { productIds: hubProductIds } });
    if (!(await isCurrentHistoryUser(expectedUserId))) return [];
    const byId = new Map(hubProducts.map((product: any) => [product.id, product]));
    for (const item of items) {
      if (item.hubProductId) item.hubProduct = byId.get(item.hubProductId);
    }
  }

  if (videoIds.length) {
    const { data, error: videosError } = await supabase
      .from('videos')
      .select('id,title,video_url,storage_path,external_url,thumbnail_url,duration')
      .in('id', videoIds)
      .abortSignal(signal);
    if (videosError) throw videosError;
    if (!(await isCurrentHistoryUser(expectedUserId))) return [];
    const byId = new Map((data || []).map((video: any) => [video.id, video]));
    for (const item of items) {
      if (item.videoId) item.video = byId.get(item.videoId);
    }
  }

  if (!(await isCurrentHistoryUser(expectedUserId))) return [];
  return items.filter((item) => item.product || item.hubProduct || item.video);
}

function HistoryItemCard({ item, onRemove }: { item: Item; onRemove: (item: Item) => void }) {
  if (item.hubProduct) {
    return (
      <Card className="group relative overflow-hidden border-white/10 bg-white/5">
        <Link to="/hub-product/$productId" params={{ productId: item.hubProduct.id }} className="block">
          <img src={item.hubProduct.image_url || ''} alt={item.hubProduct.title} className="aspect-square w-full object-cover" loading="lazy" />
          <div className="p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-primary">RUBI Store</p>
            <p className="line-clamp-2 text-sm font-bold">{item.hubProduct.title}</p>
            <p className="mt-2 text-xs text-muted-foreground">{new Date(item.viewedAt).toLocaleString('pt-BR')}</p>
          </div>
        </Link>
        <Button variant="secondary" size="icon" onClick={() => onRemove(item)} className="absolute right-2 top-2 h-8 w-8 rounded-full bg-background/80 shadow-lg backdrop-blur" aria-label={`Remover ${item.hubProduct.title} do histórico`}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </Card>
    );
  }
  if (item.product) {
    return (
      <Card className="group relative overflow-hidden border-white/10 bg-white/5">
        <Link to="/product/$slug" params={{ slug: item.product.slug }} className="block">
          <img
            src={item.product.images?.[0] || item.product.image || ''}
            alt={item.product.title}
            className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            loading="lazy"
          />
          <div className="p-4">
            <p className="line-clamp-2 text-sm font-bold">{item.product.title}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {new Date(item.viewedAt).toLocaleString('pt-BR')}
            </p>
          </div>
        </Link>
        <Button
          variant="secondary"
          size="icon"
          onClick={() => onRemove(item)}
          className="absolute right-2 top-2 h-8 w-8 rounded-full bg-background/80 shadow-lg backdrop-blur"
          aria-label={`Remover ${item.product.title} do histórico`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </Card>
    );
  }

  if (!item.video || !item.videoId) return null;

  return (
    <Card className="relative overflow-hidden border-white/10 bg-white/5 p-3">
      <Link to="/videos" hash={item.videoId} className="block">
        <div className="aspect-video overflow-hidden rounded-xl bg-black">
          <img
            src={item.video.thumbnail_url || ''}
            alt={item.video.title || 'Vídeo'}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
        <div className="p-2">
          <div className="flex items-center gap-2">
            <PlayCircle className="h-4 w-4 text-primary" />
            <p className="line-clamp-2 text-sm font-bold">
              {item.video.title || 'Vídeo assistido'}
            </p>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {new Date(item.viewedAt).toLocaleString('pt-BR')}
          </p>
        </div>
      </Link>
      <Button variant="secondary" size="sm" onClick={() => onRemove(item)} className="mt-2 w-full">
        Remover
      </Button>
    </Card>
  );
}

function HistoryPage() {
  const queryClient = useQueryClient();
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [sessionError, setSessionError] = useState(false);

  useEffect(() => {
    let active = true;
    let authEventSeen = false;
    const applySession = (nextUserId: string | null) => {
      if (!active) return;
      void queryClient.removeQueries({ queryKey: ['analytics-history'] });
      setSessionError(false);
      setUserId(nextUserId);
      setAuthReady(true);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      applySession(session?.user?.id ?? null);
    });
    void withHistoryTimeout(() => supabase.auth.getSession()).then(({ data, error }) => {
      if (active && !authEventSeen) {
        if (!error) applySession(data.session?.user?.id ?? null);
        else {
          setSessionError(true);
          setAuthReady(true);
        }
      }
    }).catch(() => {
      if (active && !authEventSeen) {
        setSessionError(true);
        setAuthReady(true);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [queryClient]);

  const history = useQuery({
    queryKey: ['analytics-history', userId],
    queryFn: () => withHistoryTimeout((signal) => getHistory(userId!, signal)),
    enabled: authReady && !!userId,
    staleTime: 30_000,
    retry: false,
  });

  const remove = async (item: Item) => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user || auth.user.id !== userId) return;

    const db = supabase as any;
    const payload = {
      user_id: auth.user.id,
      product_id: item.videoId || item.hubProductId ? null : item.product?.id ?? null,
      hub_product_id: item.hubProductId ?? null,
      video_id: item.videoId ?? null,
    };
    const conflict = item.videoId ? 'user_id,video_id' : item.hubProductId ? 'user_id,hub_product_id' : 'user_id,product_id';
    const { error } = await db
      .from('hidden_from_recently_viewed')
      .upsert(payload, { onConflict: conflict });

    if (!error && await isCurrentHistoryUser(userId)) {
      await queryClient.invalidateQueries({ queryKey: ['analytics-history', userId] });
    }
  };

  if (authReady && sessionError) {
    return (
      <main role="alert" className="container mx-auto max-w-2xl px-4 py-24 text-center">
        <Card className="border border-destructive/20 bg-gradient-to-br from-card to-destructive/5 p-8 shadow-xl sm:p-12">
          <Clock3 className="mx-auto mb-5 h-12 w-12 text-destructive/70" />
          <h1 className="text-2xl font-black tracking-tight">Não foi possível verificar sua sessão</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Não vamos mostrar um histórico vazio enquanto a conexão da sua conta não for confirmada. Atualize a página e tente novamente.</p>
          <Button className="mt-6 rounded-xl" onClick={() => window.location.reload()}>Tentar novamente</Button>
        </Card>
      </main>
    );
  }

  if (!authReady || history.isLoading) {
    return (
      <div className="container mx-auto max-w-7xl px-4 py-16">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="aspect-square rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (authReady && !sessionError && !userId) {
    return (
      <main className="container mx-auto max-w-2xl px-4 py-24 text-center">
        <Card className="border border-primary/15 bg-gradient-to-br from-card to-primary/5 p-8 shadow-xl sm:p-12">
          <Clock3 className="mx-auto mb-5 h-12 w-12 text-primary/60" />
          <h1 className="text-2xl font-black tracking-tight">Seu histórico começa com sua conta</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Entre ou crie sua conta para consultar suas descobertas salvas com segurança.</p>
          <Button asChild className="mt-6 rounded-xl"><Link to="/auth">Entrar ou criar conta</Link></Button>
        </Card>
      </main>
    );
  }

  if (history.error) {
    return (
      <main role="alert" className="container mx-auto max-w-2xl px-4 py-24 text-center">
        <Card className="border border-destructive/20 bg-gradient-to-br from-card to-destructive/5 p-8 shadow-xl shadow-destructive/5 sm:p-12">
          <Clock3 className="mx-auto mb-5 h-12 w-12 text-destructive/70" />
          <h1 className="text-2xl font-black tracking-tight">Não foi possível carregar seu histórico</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">A consulta não foi concluída. Seus registros continuam preservados; tente novamente quando a conexão estiver estável.</p>
          <Button className="mt-6 rounded-xl" onClick={() => void history.refetch()}>Tentar novamente</Button>
        </Card>
      </main>
    );
  }

  const items = history.data || [];

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background">
      <div className="container mx-auto max-w-7xl px-4 py-12 md:py-16">
        <header className="relative mb-9 overflow-hidden rounded-[2rem] border border-primary/15 bg-gradient-to-br from-[#eaf4ff] via-[#f4f8ff] to-[#dceaff] p-6 text-[#102b50] shadow-[0_24px_70px_-45px_rgba(16,43,80,.28)] dark:from-[#102b50] dark:via-[#081a32] dark:to-[#030a15] dark:text-[#eaf4ff] sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-current/15 bg-white/40 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.18em] dark:bg-white/5">
              <Sparkles className="h-3.5 w-3.5" />
              Sua jornada RUBI
            </div>
            <h1 className="mt-4 text-3xl font-black tracking-[-.045em] sm:text-5xl">
              Continue de onde parou
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 opacity-75 sm:text-base">
              Seus produtos e vídeos recentes, reunidos para você retomar suas descobertas.
            </p>
          </div>
        </header>

        <section aria-label="Resumo do histórico" className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Card className="border-primary/15 bg-gradient-to-br from-primary/10 to-transparent p-4 sm:p-5">
            <p className="text-xs font-semibold text-muted-foreground">Descobertas salvas</p>
            <p className="mt-1 text-2xl font-black tracking-tight">{items.length}</p>
          </Card>
          <Card className="border-primary/15 bg-gradient-to-br from-primary/10 to-transparent p-4 sm:p-5">
            <p className="text-xs font-semibold text-muted-foreground">Produtos</p>
            <p className="mt-1 text-2xl font-black tracking-tight">{items.filter((item) => item.product || item.hubProduct).length}</p>
          </Card>
          <Card className="col-span-2 border-primary/15 bg-gradient-to-br from-primary/10 to-transparent p-4 sm:col-span-1 sm:p-5">
            <p className="text-xs font-semibold text-muted-foreground">Vídeos</p>
            <p className="mt-1 text-2xl font-black tracking-tight">{items.filter((item) => item.video).length}</p>
          </Card>
        </section>

        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Button variant="ghost" size="sm" asChild className="mb-4 -ml-3">
              <Link to="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
              </Link>
            </Button>
            <div className="flex items-center gap-2 text-primary">
              <Clock3 className="h-4 w-4" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Navegação real</span>
            </div>
            <h2 className="mt-2 text-2xl font-black tracking-tight md:text-3xl">
              Vistos recentemente
            </h2>
          </div>
        </div>

        {items.length === 0 ? (
          <Card className="border-dashed border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 p-8 text-center shadow-xl shadow-primary/5 sm:p-12">
            <Clock3 className="mx-auto mb-5 h-12 w-12 text-muted-foreground/40" />
            <h2 className="text-xl font-black uppercase">Seu histórico está vazio</h2>
            <p className="mt-2 text-muted-foreground">
              Abra produtos ou vídeos e eles aparecerão aqui.
            </p>
            <Button asChild className="mt-6 rounded-xl">
              <Link to="/feed">
                <Compass className="mr-2 h-4 w-4" />
                Explorar ofertas
              </Link>
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {items.map((item) => (
              <HistoryItemCard key={item.key} item={item} onRemove={(value) => void remove(value)} />
            ))}
          </div>
        )}
        <div className="mt-10"><ConsumerDemoShelf area="history" /></div>
      </div>
    </div>
  );
}
