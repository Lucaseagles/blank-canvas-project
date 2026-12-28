import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Clock3, Trash2, ArrowRight, PlayCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/product/ProductCard';
import { useEffect, useState, useRef } from 'react';
import { getRetailHubHistoryProducts } from '@/lib/hub-catalog.functions';

type RecentItem = { key: string; product?: any; hubProduct?: any; video?: any; viewedAt: string; videoId?: string; hubProductId?: string };

function metadataString(metadata: unknown, key: string): string | undefined {
  if (!metadata || Array.isArray(metadata) || typeof metadata !== 'object') return undefined;
  const value = (metadata as Record<string, unknown>)[key];
  return typeof value === 'string' ? value : undefined;
}

function metadataVideoId(metadata: unknown): string | undefined {
  if (!metadata || Array.isArray(metadata) || typeof metadata !== 'object') return undefined;
  return metadataString(metadata, 'video_id');
}

async function isCurrentHistoryUser(expectedUserId: string): Promise<boolean> {
  const { data, error } = await supabase.auth.getSession();
  return !error && data.session?.user.id === expectedUserId;
}

async function getRecent(expectedUserId: string, limit = 8): Promise<RecentItem[]> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user || auth.user.id !== expectedUserId) return [];
  const db = supabase as any;
  const { data: hidden } = await db.from('hidden_from_recently_viewed').select('product_id, hub_product_id, video_id').eq('user_id', expectedUserId);
  if (!(await isCurrentHistoryUser(expectedUserId))) return [];
  const hiddenProducts = new Set((hidden || []).map((x: any) => x.product_id).filter(Boolean));
  const hiddenHubProducts = new Set((hidden || []).map((x: any) => x.hub_product_id).filter(Boolean));
  const hiddenVideos = new Set((hidden || []).map((x: any) => x.video_id).filter(Boolean));
  const { data: events, error } = await supabase.from('analytics_events').select('id,event_type,product_id,created_at,metadata').eq('user_id', auth.user.id).in('event_type', ['PRODUCT_VIEW', 'PRODUCT_OFFER_VIEWED', 'product_offer_viewed', 'RUBI_STORE_PRODUCT_VIEW', 'VIDEO_START', 'VIDEO_PROGRESS', 'video_start', 'video_complete', 'RUBI_STORY_VIEWED']).order('created_at', { ascending: false }).limit(Math.max(limit * 8, 80));
  if (error) throw error;
  if (!(await isCurrentHistoryUser(expectedUserId))) return [];
  const seen = new Set<string>(); const result: RecentItem[] = [];
  for (const event of events || []) {
    const videoId = metadataVideoId(event.metadata);
    const hubProductId = metadataString(event.metadata, 'hub_product_id')
      ?? (metadataString(event.metadata, 'catalog_type') === 'hub_product' ? event.product_id ?? undefined : undefined);
    const legacyProductId = hubProductId ? undefined : event.product_id ?? undefined;
    const key = videoId ? `video:${videoId}` : hubProductId ? `hub-product:${hubProductId}` : legacyProductId ? `product:${legacyProductId}` : '';
    if (!key || seen.has(key) || (videoId ? hiddenVideos.has(videoId) : hubProductId ? hiddenHubProducts.has(hubProductId) : hiddenProducts.has(legacyProductId))) continue;
    seen.add(key); result.push({ key, viewedAt: event.created_at, ...(videoId ? { videoId } : {}), ...(hubProductId ? { hubProductId } : {}) });
    if (result.length >= limit) break;
  }
  const productIds = result.filter(x => x.key.startsWith('product:')).map(x => x.key.slice(8));
  if (productIds.length) {
    const { data } = await supabase.from('products').select('*, marketplaces(name), video_products(id)').in('id', productIds);
    if (!(await isCurrentHistoryUser(expectedUserId))) return [];
    const byId = new Map((data || []).map((p: any) => [p.id, p]));
    for (const item of result) if (item.key.startsWith('product:')) item.product = byId.get(item.key.slice(8));
  }
  const hubProductIds = result.flatMap(item => item.hubProductId ? [item.hubProductId] : []);
  if (hubProductIds.length) {
    const hubProducts = await getRetailHubHistoryProducts({ data: { productIds: hubProductIds } });
    if (!(await isCurrentHistoryUser(expectedUserId))) return [];
    const byId = new Map(hubProducts.map((product: any) => [product.id, product]));
    for (const item of result) if (item.hubProductId) item.hubProduct = byId.get(item.hubProductId);
  }
  const videoIds = result.flatMap(item => item.videoId ? [item.videoId] : []);
  if (videoIds.length) {
    const { data } = await supabase.from('videos').select('id,title,video_url,storage_path,external_url,thumbnail_url,duration').in('id', videoIds);
    if (!(await isCurrentHistoryUser(expectedUserId))) return [];
    const byId = new Map((data || []).map((v: any) => [v.id, v]));
    for (const item of result) if (item.videoId) item.video = byId.get(item.videoId);
  }
  if (!(await isCurrentHistoryUser(expectedUserId))) return [];
  return result.filter(x => x.product || x.hubProduct || x.video);
}

function toCardProduct(product: any) { return { id: product.id, slug: product.slug || '', categoryId: product.category_id, title: product.title, price: product.current_price ?? product.price ?? 0, previousPrice: product.previous_price, discount: product.discount, image: product.images?.[0] || product.image || '', marketplace: product.marketplaces?.name || product.marketplace || 'Marketplace', rating: product.rating, reviewCount: product.review_count, affiliateUrl: product.affiliate_url || null, hasVideo: Boolean(product.video_products?.length), isBestOffer: product.is_best_offer, offerScore: product.offer_score }; }

export function ContinueBrowsing({ limit = 8, compact = false }: { limit?: number; compact?: boolean }) {
  const queryClient = useQueryClient();
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const currentUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    let authEventSeen = false;
    const applySession = (nextUserId: string | null) => {
      if (!active) return;
      const previousUserId = currentUserIdRef.current;
      currentUserIdRef.current = nextUserId;
      if (previousUserId && previousUserId !== nextUserId) {
        void queryClient.removeQueries({ queryKey: ['recently-viewed', previousUserId] });
      }
      setUserId(nextUserId);
      setAuthReady(true);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      applySession(session?.user?.id ?? null);
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (active && !authEventSeen) applySession(error ? null : data.session?.user?.id ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [queryClient]);

  const recent = useQuery({
    queryKey: ['recently-viewed', userId, limit],
    queryFn: () => getRecent(userId!, limit),
    enabled: authReady && !!userId,
    staleTime: 30_000,
  });
  const items = recent.data || [];
  if (!authReady || !userId || recent.isLoading || !items.length) return null;
  const hide = async (item: RecentItem) => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user || auth.user.id !== userId) return;
    const db = supabase as any;
    const payload = { user_id: userId, product_id: item.videoId || item.hubProductId ? null : item.product?.id ?? null, hub_product_id: item.hubProductId ?? null, video_id: item.videoId ?? null };
    const conflict = item.videoId ? 'user_id,video_id' : item.hubProductId ? 'user_id,hub_product_id' : 'user_id,product_id';
    const { error } = await db.from('hidden_from_recently_viewed').upsert(payload, { onConflict: conflict });
    // The write remains scoped to the initiating user; never refresh a stale
    // query after an account switch while the mutation was in flight.
    if (!error && await isCurrentHistoryUser(userId)) {
      await queryClient.invalidateQueries({ queryKey: ['recently-viewed', userId] });
    }
  };
  return <section className={compact ? 'py-8' : 'py-16'} aria-labelledby="continue-browsing-title"><div className="mx-auto w-full max-w-7xl px-4"><div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><div className="mb-2 flex items-center gap-2 text-primary"><Clock3 className="h-4 w-4" /><span className="text-[10px] font-black uppercase tracking-[0.2em]">Seu histórico real</span></div><h2 id="continue-browsing-title" className="text-3xl font-black uppercase italic tracking-tight md:text-5xl">Continue de onde parou</h2></div><Button variant="ghost" size="sm" asChild className="font-black uppercase tracking-widest text-[10px]"><Link to="/history">Ver histórico <ArrowRight className="ml-2 h-4 w-4" /></Link></Button></div><div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">{items.map(item => item.hubProduct ? <div key={item.key} className="relative min-w-0 overflow-hidden rounded-2xl border bg-card"><Link to="/hub-product/$productId" params={{ productId: item.hubProduct.id }} className="block"><div className="aspect-square overflow-hidden bg-muted"><img src={item.hubProduct.image_url || ''} alt={item.hubProduct.title} className="h-full w-full object-cover" loading="lazy" /></div><div className="p-3"><p className="text-[10px] font-black uppercase text-primary">RUBI Store</p><p className="line-clamp-2 text-sm font-bold">{item.hubProduct.title}</p></div></Link><Button variant="secondary" size="icon" onClick={() => void hide(item)} className="absolute right-2 top-2 z-20 h-8 w-8 rounded-full bg-background/80 shadow-lg backdrop-blur" aria-label={`Remover ${item.hubProduct.title} do histórico`}><Trash2 className="h-3.5 w-3.5" /></Button></div> : item.product ? <div key={item.key} className="relative min-w-0"><ProductCard {...toCardProduct(item.product)} /><Button variant="secondary" size="icon" onClick={() => void hide(item)} className="absolute right-2 top-2 z-20 h-8 w-8 rounded-full bg-background/80 shadow-lg backdrop-blur" aria-label={`Remover ${item.product.title} do histórico`}><Trash2 className="h-3.5 w-3.5" /></Button></div> : item.video && item.videoId ? <div key={item.key} className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-4"><Link to="/videos" hash={item.videoId} className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"><div className="aspect-video overflow-hidden rounded-xl bg-black"><img src={item.video.thumbnail_url || ''} alt={item.video.title || 'Vídeo'} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" loading="lazy" /></div><p className="mt-3 line-clamp-2 text-sm font-bold">{item.video.title || 'Vídeo assistido'}</p><div className="mt-3 flex items-center gap-2"><PlayCircle className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Retomar vídeo</span></div></Link><Button variant="secondary" size="sm" onClick={() => void hide(item)} className="mt-3 w-full">Remover</Button></div> : null)}</div></div></section>;
}
