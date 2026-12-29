import { createFileRoute, Link } from "@tanstack/react-router";
import { getVideos } from "@/lib/video.functions";
import { updateInterestScore } from "@/lib/personalization.functions";
import { VideoPlayback } from "@/components/video/VideoPlayback";
import { VideoSocialMilestone } from "@/components/video/VideoSocialMilestone";
import { RubiAffiliateMiniInvite } from "@/components/profile/RubiAffiliateMiniInvite";
import { useServerFn } from "@tanstack/react-start";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Share2, ShoppingBag, ArrowLeft, Play, Sparkles, Compass, Bookmark } from "lucide-react";
import { toast } from "sonner";
import { trackDiscoveryEvent } from "@/lib/analytics";
import { ConsumerDemoVideoShelf } from "@/components/video/ConsumerDemoVideoShelf";
import { formatVideoCatalogPrice } from "@/lib/rubi-unified-video-feed";

const marketplaceProductForVideo = (video: any) =>
  video.video_products?.find((entry: any) => entry.source_kind === "marketplace_product")?.products ?? null;

const hubProductForVideo = (video: any) =>
  video.video_products?.find((entry: any) => entry.source_kind === "hub_product")?.hub_products ?? null;

const videoPlatformLabel = (platform: string | undefined): string => ({
  shopee: "Shopee",
  tiktok: "TikTok",
  instagram: "Instagram",
  kwai: "Kwai",
  shein: "SHEIN",
  mercado_livre: "Mercado Livre",
  youtube: "YouTube",
}[platform ?? ""] ?? "plataforma externa");

const videoSourceLabel = (video: any): string => {
  if (video.creator) {
    return video.creator.contentSource === "social_link"
      ? `Link externo · ${videoPlatformLabel(video.creator.sourcePlatform)}`
      : "Vídeo enviado por parceiro";
  }
  if (video.content_source === "bridge") {
    return `Origem externa · ${videoPlatformLabel(video.source_platform)}`;
  }
  return video.external_url && !video.storage_path
    ? "Link externo cadastrado pela RUBI"
    : "Publicado pela RUBI";
};

const videoAuthorLabel = (video: any): string => {
  if (video.creator?.name) return `Responsável: ${video.creator.name}`;
  if (video.content_source === "bridge") return "Responsável: plataforma de origem";
  return "Responsável: RUBI Eagles";
};

let publicVideoMemoryCache: { videos: any[]; savedAt: number } | null = null;
const PUBLIC_VIDEO_CACHE_TTL_MS = 30_000;
const VIDEO_FEED_TIMEOUT_MS = 12_000;

export const Route = createFileRoute("/videos")({
  head: () => ({
    meta: [
      { title: "Video Commerce — Ofertas em Vídeo" },
      { name: "description", content: "Feed vertical de vídeos curtos com produtos em destaque e links diretos para a oferta." },
      { property: "og:title", content: "Video Commerce — Ofertas em Vídeo" },
      { property: "og:description", content: "Feed vertical de vídeos curtos com produtos em destaque e links diretos para a oferta." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VideoFeedPage,
});

function VideoFeedPage() {
  const fetchVideos = useServerFn(getVideos);
  const trackVideoInterest = useServerFn(updateInterestScore);
  const [videos, setVideos] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [savedVideoIds, setSavedVideoIds] = useState<Set<string>>(new Set());
  const [isConsumer, setIsConsumer] = useState(false);
  const [savingVideoId, setSavingVideoId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    let publicVideosLoaded = false;
    const load = async () => {
      // Start session lookup alongside the public video request, but never make
      // the public feed wait for profile and saved-video personalization.
      const cachedPublicVideos = publicVideoMemoryCache;
      if (cachedPublicVideos && Date.now() - cachedPublicVideos.savedAt < PUBLIC_VIDEO_CACHE_TTL_MS) {
        setVideos(cachedPublicVideos.videos);
        publicVideosLoaded = true;
        setIsLoading(false);
      }
      try {
        let timeoutId: ReturnType<typeof setTimeout> | undefined;
        const timeout = new Promise<never>((_, reject) => {
          timeoutId = setTimeout(
            () => reject(new Error("A conexão demorou para carregar os vídeos.")),
            VIDEO_FEED_TIMEOUT_MS,
          );
        });
        const data = await Promise.race([
          fetchVideos({ data: { status: "published", limit: 20, includeScheduled: false } }),
          timeout,
        ]);
        if (timeoutId !== undefined) clearTimeout(timeoutId);
        if (!mounted) return;
        setVideos(data || []);
        publicVideoMemoryCache = { videos: data || [], savedAt: Date.now() };
        publicVideosLoaded = true;
        setLoadError(null);
        setIsLoading(false);


      } catch (error) {
        console.error("Video feed load error:", error);
        if (!mounted) return;
        // A failed public-feed refresh must not erase videos already loaded.
        if (!publicVideosLoaded) {
          setLoadError(error instanceof Error && /demorou|timeout/i.test(error.message)
            ? "A conexão demorou para responder. Tente novamente."
            : "Não foi possível carregar os vídeos agora. Tente novamente em instantes.");
        } else {
          console.warn("Video refresh or personalization failed; previously loaded public videos remain visible.");
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    void load();
    return () => { mounted = false; };
  }, [fetchVideos]);

  // Keep saved-video state bound to the current account, including in-place account switches.
  const savedStateGeneration = useRef(0);
  useEffect(() => {
    let mounted = true;
    let authEventSeen = false;

    const syncConsumerState = async (expectedUserId: string | null) => {
      const generation = ++savedStateGeneration.current;
      setUserId(expectedUserId);
      setIsConsumer(false);
      setSavedVideoIds(new Set());
      setSavingVideoId(null);
      if (!expectedUserId) return;

      try {
        const db = supabase as any;
        const { data: consumerProfile, error: profileError } = await db
          .from("commercial_profiles")
          .select("id")
          .eq("user_id", expectedUserId)
          .eq("audience", "consumer")
          .maybeSingle();
        if (generation !== savedStateGeneration.current || !mounted) return;
        if (profileError) throw profileError;
        if (!consumerProfile) return;

        setIsConsumer(true);
        const { data: saved, error: savedError } = await db
          .from("rubi_saved_videos")
          .select("video_id")
          .eq("user_id", expectedUserId);
        if (generation !== savedStateGeneration.current || !mounted) return;
        if (savedError) throw savedError;
        setSavedVideoIds(new Set((saved ?? []).map((item: { video_id: string }) => item.video_id)));
      } catch (error) {
        if (generation !== savedStateGeneration.current || !mounted) return;
        console.error("Video personalization load error:", error);
        setIsConsumer(false);
        setSavedVideoIds(new Set());
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      void syncConsumerState(session?.user?.id ?? null);
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted || authEventSeen) return;
      void syncConsumerState(error ? null : data.session?.user?.id ?? null);
    });

    return () => {
      mounted = false;
      savedStateGeneration.current += 1;
      subscription.unsubscribe();
    };
  }, []);

  // Deep links from history, saved videos and shared URLs must open the exact clip.
  useEffect(() => {
    if (isLoading || !videos.length || typeof window === "undefined") return;
    const rawHash = window.location.hash.slice(1);
    if (!rawHash) return;
    let targetId = rawHash;
    try {
      targetId = decodeURIComponent(rawHash);
    } catch {
      // Keep the literal hash if it is not valid URI encoding.
    }
    const target = document.getElementById(targetId);
    if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
  }, [isLoading, videos]);

  const handleVideoEvent = async (videoId: string, categoryId: string | null, action: string) => {
    // Interest scoring requires a real category UUID; never invent a "general" category.
    if (!userId || !categoryId) return;
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!session || session.user.id !== userId || !session.access_token) {
        throw new Error("Authenticated session is unavailable for video interest tracking");
      }
      const tracked = await trackVideoInterest({
        data: { userId, accessToken: session.access_token, categoryId, action, metadata: { video_id: videoId } },
      });
      if (!tracked.success) {
        console.warn("Video interest signal was not recorded:", tracked.error);
        return;
      }
      if (action === 'favorite') {
        setVideos(prev => prev.map(v => v.id === videoId ? { ...v, is_liked: !v.is_liked } : v));
        toast.success("Preferência registrada para personalizar suas recomendações.");
      }
    } catch (err) { console.error("Video tracking error:", err); }
  };

  const handleSaveVideo = async (videoId: string) => {
    if (!userId) {
      toast.info("Entre na sua conta para guardar vídeos.");
      window.location.href = "/auth?audience=consumer&returnTo=%2Fvideos";
      return;
    }
    if (!isConsumer) {
      toast.info("A biblioteca de vídeos salvos é exclusiva do perfil consumidor.");
      return;
    }
    if (!videoId || savingVideoId) return;
    setSavingVideoId(videoId);
    const generation = savedStateGeneration.current;
    const db = supabase as any;
    const alreadySaved = savedVideoIds.has(videoId);
    try {
      const result = alreadySaved
        ? await db.from("rubi_saved_videos").delete().eq("user_id", userId).eq("video_id", videoId)
        : await db.from("rubi_saved_videos").insert({ user_id: userId, video_id: videoId });
      if (generation !== savedStateGeneration.current) return;
      if (result.error) {
        const unavailable = /rubi_saved_videos|schema cache|does not exist/i.test(result.error.message ?? "");
        toast.error(unavailable
          ? "A biblioteca de vídeos salvos ainda não está disponível neste ambiente."
          : "Não foi possível atualizar seus vídeos salvos.");
      } else {
        setSavedVideoIds((current) => {
          const next = new Set(current);
          if (alreadySaved) next.delete(videoId);
          else next.add(videoId);
          return next;
        });
        toast.success(alreadySaved ? "Vídeo removido dos salvos." : "Vídeo guardado na sua biblioteca.");
      }
    } catch {
      if (generation === savedStateGeneration.current) toast.error("Não foi possível atualizar seus vídeos salvos.");
    } finally {
      if (generation === savedStateGeneration.current) setSavingVideoId(null);
    }
  };

  const handleShare = async (video: any) => {
    const url = `${window.location.origin}/videos#${video.id}`;
    try {
      if (navigator.share) await navigator.share({ title: video.title, url });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); toast.success("Link copiado."); }
    } catch { /* User cancelled native share. */ }
  };

  if (isLoading) return (
    <main className="flex min-h-[100dvh] w-full flex-col items-center justify-center gap-5 bg-gradient-to-b from-slate-950 via-black to-slate-900 px-6 text-center text-white">
      <div role="status" aria-label="Carregando vídeos" className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
        <h1 className="text-xl font-black tracking-tight">Preparando suas descobertas em vídeo</h1>
        <p className="max-w-sm text-sm leading-6 text-white/60">Estamos buscando os vídeos publicados. Esta etapa não deve bloquear sua navegação.</p>
      </div>
      <Link to="/" className="min-h-touch rounded-full border border-white/20 px-5 py-3 text-sm font-bold text-white/80 hover:bg-white/10">Voltar ao início</Link>
    </main>
  );

  return <div className="h-[100dvh] w-full bg-black overflow-y-scroll snap-y snap-mandatory scrollbar-hide">
    <Link to="/hub-shop" aria-label="Abrir loja oficial RUBI Eagles" className="fixed top-[max(1rem,env(safe-area-inset-top))] right-4 z-50 flex min-h-touch items-center gap-2 rounded-full border border-white/20 bg-black/45 px-4 py-2 text-xs font-black text-white backdrop-blur-xl hover:bg-black/70"><ShoppingBag className="h-4 w-4" /> Loja RUBI</Link>
    <Link to="/" aria-label="Voltar para o início" className="fixed top-[max(1rem,env(safe-area-inset-top))] left-4 z-50 min-h-touch min-w-touch rounded-full bg-black/30 backdrop-blur-xl border border-white/10 flex items-center justify-center text-white hover:bg-black/50 transition-all"><ArrowLeft className="w-6 h-6" /></Link>
    {loadError ? <div className="h-[100dvh] w-full flex flex-col items-center justify-center gap-4 p-6 text-center text-white"><h2 className="text-2xl font-black">Não foi possível carregar o feed</h2><p className="max-w-md text-sm text-white/60">{loadError}</p><Button variant="outline" className="text-white border-white/20 min-h-touch" onClick={() => window.location.reload()}>Tentar novamente</Button></div> : videos.length > 0 ? videos.map((video, index) => <div key={video.id} id={video.id} className="h-[100dvh] w-full snap-start relative flex items-center justify-center overflow-hidden">
      <VideoPlayback src={video.playback_url || video.external_url || video.video_url || ""} poster={video.poster_url || video.thumbnail_url} title={video.title} className="h-full w-full object-cover rounded-none border-none shadow-none" autoPlay loop onStart={() => { void trackDiscoveryEvent("recommendation_view", { video_id: video.id, placement: "video_commerce" }); handleVideoEvent(video.id, video.category_id, 'video_start'); }} onComplete={() => handleVideoEvent(video.id, video.category_id, 'video_complete')} />
      {index > 0 && index % 5 === 0 && <div className="absolute top-[max(5rem,env(safe-area-inset-top)+4rem)] left-0 right-0 z-40 pointer-events-none"><div className="pointer-events-auto"><VideoSocialMilestone /></div></div>}
      <div className="absolute right-4 bottom-[calc(8rem+env(safe-area-inset-bottom))] z-40 flex flex-col gap-4 items-center">
        <Button size="icon" variant="ghost" aria-label={video.is_liked ? "Remover gostei deste vídeo" : "Gostei deste vídeo; ajuda a personalizar recomendações"} aria-pressed={Boolean(video.is_liked)} className={cn("w-14 h-14 min-h-touch min-w-touch rounded-full bg-black/20 backdrop-blur-xl border border-white/10 text-white hover:bg-black/40 hover:scale-110 transition-all", video.is_liked && "text-primary border-primary/50 bg-primary/10")} onClick={(e) => { e.stopPropagation(); handleVideoEvent(video.id, video.category_id, 'favorite'); }}><Heart className={cn("w-7 h-7", video.is_liked && "fill-current")} /></Button>
        {isConsumer && video.content_source !== "bridge" && <Button size="icon" variant="ghost" aria-label={savedVideoIds.has(video.id) ? "Remover vídeo dos salvos" : "Salvar vídeo na biblioteca"} aria-pressed={savedVideoIds.has(video.id)} disabled={savingVideoId === video.id} className={cn("w-14 h-14 min-h-touch min-w-touch rounded-full bg-black/20 backdrop-blur-xl border border-white/10 text-white hover:bg-black/40 transition-all", savedVideoIds.has(video.id) && "text-primary border-primary/50 bg-primary/10")} onClick={(e) => { e.stopPropagation(); void handleSaveVideo(video.id); }}><Bookmark className={cn("w-7 h-7", savedVideoIds.has(video.id) && "fill-current")} /></Button>}
        <Button size="icon" variant="ghost" aria-label="Compartilhar vídeo" className="w-14 h-14 min-h-touch min-w-touch rounded-full bg-black/20 backdrop-blur-xl border border-white/10 text-white hover:bg-black/40 transition-all" onClick={() => handleShare(video)}><Share2 className="w-7 h-7" /></Button>
        {marketplaceProductForVideo(video)?.slug && <Link to="/product/$slug" params={{ slug: marketplaceProductForVideo(video).slug }} onClick={() => { void trackDiscoveryEvent("recommendation_click", { video_id: video.id, product_id: marketplaceProductForVideo(video).id, destination: "video_product" }); }} aria-label="Ver produto"><Button size="icon" variant="ghost" className="w-14 h-14 min-h-touch min-w-touch rounded-full bg-primary text-white shadow-2xl shadow-primary/30 hover:scale-110 transition-all"><ShoppingBag className="w-7 h-7" /></Button></Link>}
        {hubProductForVideo(video)?.id && <Link to="/hub-product/$productId" params={{ productId: hubProductForVideo(video).id }} onClick={() => { void trackDiscoveryEvent("recommendation_click", { video_id: video.id, product_id: hubProductForVideo(video).id, destination: "video_hub_product" }); }} aria-label="Ver oferta da RUBI Store"><Button size="icon" variant="ghost" className="w-14 h-14 min-h-touch min-w-touch rounded-full bg-primary text-white shadow-2xl shadow-primary/30 hover:scale-110 transition-all"><ShoppingBag className="w-7 h-7" /></Button></Link>}
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 bg-gradient-to-t from-black/90 via-black/50 to-transparent"><div className="max-w-xl space-y-4 pr-2">
        <div className="flex items-center gap-3 flex-wrap"><Badge className="bg-primary/20 text-primary border-primary/30 font-black uppercase tracking-widest text-[10px]">{videoSourceLabel(video)}</Badge><Badge variant="outline" className="text-white/80 border-white/20 text-[9px]">{videoAuthorLabel(video)}</Badge>{video.video_products?.length > 0 && <Badge variant="outline" className="text-white border-white/20 glass-surface uppercase text-[9px]">{video.video_products.length} Produtos</Badge>}{video.scheduled_for && new Date(video.scheduled_for) > new Date() && <Badge className="bg-amber-500 text-white border-none font-black uppercase tracking-widest text-[10px]">ESTREIA EM ANDAMENTO</Badge>}</div>
        <h2 className="text-2xl font-black text-white leading-tight italic uppercase tracking-tighter">{video.title}</h2>
        {marketplaceProductForVideo(video)?.slug && <div className="p-4 rounded-2xl bg-white/5 backdrop-blur-2xl border border-white/10 flex items-center justify-between group cursor-pointer hover:bg-white/10 transition-all"><div className="flex items-center gap-4 min-w-0"><div className="w-12 h-12 rounded-xl bg-muted overflow-hidden shrink-0"><img src={marketplaceProductForVideo(video).images?.[0]} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" /></div><div className="min-w-0"><p className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Produto em Destaque</p><p className="text-sm font-black text-white truncate max-w-[150px]">{marketplaceProductForVideo(video).title}</p></div></div>{formatVideoCatalogPrice(marketplaceProductForVideo(video).current_price) && <div className="text-right shrink-0 ml-3"><p className="text-lg font-black text-primary italic leading-none">{formatVideoCatalogPrice(marketplaceProductForVideo(video).current_price)}</p></div>}</div>}
        {hubProductForVideo(video)?.id && <Link to="/hub-product/$productId" params={{ productId: hubProductForVideo(video).id }} onClick={() => { void trackDiscoveryEvent("recommendation_click", { video_id: video.id, product_id: hubProductForVideo(video).id, destination: "video_hub_product" }); }} className="block p-4 rounded-2xl bg-white/5 backdrop-blur-2xl border border-white/10 hover:bg-white/10 transition-all"><div className="flex items-center justify-between gap-4"><div className="flex items-center gap-4 min-w-0"><div className="w-12 h-12 rounded-xl bg-muted overflow-hidden shrink-0"><img src={hubProductForVideo(video).image_url || ""} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" /></div><div className="min-w-0"><p className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Oferta da RUBI Store</p><p className="text-sm font-black text-white truncate max-w-[150px]">{hubProductForVideo(video).title}</p></div></div>{formatVideoCatalogPrice(hubProductForVideo(video).retail_price) && <div className="text-right shrink-0 ml-3"><p className="text-lg font-black text-primary italic leading-none">{formatVideoCatalogPrice(hubProductForVideo(video).retail_price)}</p></div>}</div></Link>}
      </div></div>
    </div>) : <><div className="min-h-[100dvh] w-full flex flex-col items-center justify-center gap-8 p-6 py-24 text-center"><div className="mx-auto grid h-20 w-20 place-items-center rounded-[1.8rem] border border-white/15 bg-white/10 text-white shadow-2xl backdrop-blur-xl"><Play className="h-9 w-9 fill-current" /></div><Badge className="border-white/15 bg-white/10 text-white"><Sparkles className="mr-1 h-3 w-3" /> Descoberta em vídeo</Badge><h2 className="text-3xl font-black text-white tracking-tight md:text-5xl">Seu próximo achado pode estar em um vídeo.</h2><p className="max-w-md text-sm leading-6 text-white/60">Estamos preparando novas descobertas. Enquanto isso, explore produtos e coleções na RUBI Store.</p><div className="flex flex-wrap justify-center gap-3"><Button variant="outline" className="text-white border-white/20 min-h-touch" asChild><Link to="/">Voltar ao início</Link></Button><Button className="min-h-touch" asChild><Link to="/hub-shop"><Compass className="mr-2 h-4 w-4" /> Explorar a loja</Link></Button></div></div><ConsumerDemoVideoShelf /></>}
    {userId && <RubiAffiliateMiniInvite userId={userId} placement="left" />}
  </div>;
}
