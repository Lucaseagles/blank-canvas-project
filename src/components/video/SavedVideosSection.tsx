import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Bookmark, Play, Trash2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { withConsumerRequestTimeout } from "@/lib/consumer-request-guard";

type SavedVideo = {
  video_id: string;
  created_at: string;
  video: {
    id: string;
    title: string;
    thumbnail_url: string | null;
    caption: string | null;
  } | null;
};

export function SavedVideosSection() {
  const [userId, setUserId] = useState<string | null>(null);
  const [isConsumer, setIsConsumer] = useState(false);
  const [items, setItems] = useState<SavedVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const loadGeneration = useRef(0);

  const load = async () => {
    const generation = ++loadGeneration.current;
    setLoading(true);
    setError(false);
    setAuthError(false);
    setUserId(null);
    setIsConsumer(false);
    setItems([]);
    setRemoving(null);
    let sessionVerified = false;
    try {
      const { data: auth, error: authLookupError } = await withConsumerRequestTimeout(
        supabase.auth.getUser(),
        "A verificação da sua conta demorou para responder.",
      );
      if (authLookupError) throw authLookupError;
      sessionVerified = true;
      const id = auth.user?.id ?? null;
      setUserId(id);
      if (!id) {
        setIsConsumer(false);
        setItems([]);
        return;
      }
      const db = supabase as any;
      const { data: consumerProfile, error: profileError } = await withConsumerRequestTimeout((async () => await db
        .from("commercial_profiles")
        .select("id")
        .eq("user_id", id)
        .eq("audience", "consumer")
        .maybeSingle())(), "A verificação do perfil consumidor demorou para responder.");
      if (generation !== loadGeneration.current) return;
      if (profileError) throw profileError;
      if (!consumerProfile) {
        setIsConsumer(false);
        setItems([]);
        return;
      }
      setIsConsumer(true);
      const { data, error: queryError } = await withConsumerRequestTimeout((async () => await db
        .from("rubi_saved_videos")
        .select("video_id, created_at, video:videos(id, title, thumbnail_url, caption)")
        .eq("user_id", id)
        .order("created_at", { ascending: false }))(), "Seus vídeos salvos demoraram para responder.");
      if (generation !== loadGeneration.current) return;
      if (queryError) throw queryError;
      setItems((data ?? []) as SavedVideo[]);
    } catch (loadError) {
      if (generation !== loadGeneration.current) return;
      console.error("Saved videos load error:", loadError);
      setError(true);
      if (!sessionVerified) setAuthError(true);
      setItems([]);
    } finally {
      if (generation === loadGeneration.current) setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    void load().then(() => {
      if (!mounted) return;
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (mounted && (event === "SIGNED_IN" || event === "SIGNED_OUT")) void load();
    });
    return () => {
      mounted = false;
      loadGeneration.current += 1;
      listener.subscription.unsubscribe();
    };
  }, []);

  const remove = async (videoId: string) => {
    if (!userId || removing) return;
    const generation = loadGeneration.current;
    const initiatingUserId = userId;
    setRemoving(videoId);
    try {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user || auth.user.id !== initiatingUserId || generation !== loadGeneration.current) return;
      const db = supabase as any;
      const { error: deleteError } = await db
        .from("rubi_saved_videos")
        .delete()
        .eq("user_id", initiatingUserId)
        .eq("video_id", videoId);
      if (generation !== loadGeneration.current) return;
      if (deleteError) {
        toast.error("Não foi possível remover este vídeo agora.");
      } else {
        setItems((current) => current.filter((item) => item.video_id !== videoId));
        toast.success("Vídeo removido dos salvos.");
      }
    } catch {
      if (generation === loadGeneration.current) toast.error("Não foi possível remover este vídeo agora.");
    } finally {
      if (generation === loadGeneration.current) setRemoving(null);
    }
  };

  if (userId && !isConsumer && !loading && !error) return null;

  return (
    <section aria-labelledby="saved-videos-heading" className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[.16em] text-primary"><Bookmark className="h-3.5 w-3.5" /> Sua biblioteca</span>
          <h2 id="saved-videos-heading" className="mt-2 text-2xl font-black tracking-tight text-foreground">Vídeos salvos</h2>
          <p className="mt-1 text-sm text-muted-foreground">Vídeos que você escolheu guardar para assistir novamente.</p>
        </div>
        <Button asChild variant="outline" className="shrink-0 rounded-xl"><Link to="/videos">Explorar vídeos</Link></Button>
      </div>

      {authError ? (
        <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <p className="text-sm text-muted-foreground">Não foi possível verificar sua conta para abrir os vídeos salvos.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => void load()}>Tentar novamente</Button>
        </div>
      ) : !userId && !loading ? (
        <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          Entre na sua conta para manter seus vídeos salvos entre dispositivos.
          <div className="mt-3"><Button asChild size="sm"><Link to="/auth" search={{ audience: "consumer", returnTo: "/favorites" }}>Entrar</Link></Button></div>
        </div>
      ) : loading ? (
        <div role="status" aria-label="Carregando vídeos salvos" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => <div key={index} className="aspect-[4/5] rounded-2xl bg-muted" />)}
        </div>
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-dashed p-6 text-center">
          <p className="text-sm text-muted-foreground">Não foi possível carregar seus vídeos salvos.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => void load()}>Tentar novamente</Button>
        </div>
      ) : items.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.filter((item) => item.video).map((item) => (
            <article key={item.video_id} className="group overflow-hidden rounded-2xl border bg-card shadow-sm">
              <Link to="/videos" hash={item.video_id} className="relative block aspect-[4/5] overflow-hidden bg-muted">
                {item.video?.thumbnail_url ? <img src={item.video.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" /> : <div className="grid h-full place-items-center text-muted-foreground"><Video className="h-10 w-10" /></div>}
                <span className="absolute inset-0 grid place-items-center bg-black/15 text-white"><span className="grid h-11 w-11 place-items-center rounded-full bg-black/45 backdrop-blur"><Play className="h-5 w-5 fill-current" /></span></span>
              </Link>
              <div className="flex items-start justify-between gap-2 p-3">
                <div className="min-w-0"><p className="line-clamp-2 text-sm font-bold">{item.video?.title}</p><p className="mt-1 text-[11px] text-muted-foreground">Salvo na sua biblioteca</p></div>
                <Button type="button" variant="ghost" size="icon" aria-label="Remover vídeo dos salvos" disabled={removing === item.video_id} onClick={() => void remove(item.video_id)} className="h-9 w-9 shrink-0 rounded-full text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed bg-card px-6 py-10 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><Bookmark className="h-5 w-5" /></div>
          <p className="mt-4 font-bold">Sua biblioteca ainda está vazia</p>
          <p className="mt-1 text-sm text-muted-foreground">Toque em salvar nos vídeos que quiser rever depois.</p>
          <Button asChild className="mt-4 rounded-xl"><Link to="/videos">Descobrir vídeos</Link></Button>
        </div>
      )}
    </section>
  );
}
