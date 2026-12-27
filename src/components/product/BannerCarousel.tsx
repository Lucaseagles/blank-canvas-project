import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { trackDiscoveryEvent } from "@/lib/analytics";

function currentDevice() {
  if (typeof window === "undefined") return "all";
  const width = window.innerWidth;
  return width < 768 ? "mobile" : width < 1024 ? "tablet" : "desktop";
}

export function BannerCarousel() {
  const [device, setDevice] = useState(currentDevice);
  const trackedBannerViews = useRef(new Set<string>());
  useEffect(() => { const onResize = () => setDevice(currentDevice()); window.addEventListener("resize", onResize); return () => window.removeEventListener("resize", onResize); }, []);
  const { data: banners, isError, refetch } = useQuery({
    queryKey: ["banners", device],
    refetchInterval: 60_000,
    queryFn: async () => {
      const now = new Date().toISOString();
      const { data, error } = await supabase.from("banners")
        .select("*")
        .eq("is_active", true)
        .or(`starts_at.is.null,starts_at.lte.${now}`)
        .or(`ends_at.is.null,ends_at.gte.${now}`)
        .order("position");
      if (error) throw error;
      return (data ?? []).filter((banner) => {
        const target = String(banner.target_device ?? "all");
        return target === "all" || target === device;
      });
    },
  });

  useEffect(() => {
    if (!banners?.length) return;
    banners.forEach((banner, position) => {
      if (trackedBannerViews.current.has(banner.id)) return;
      trackedBannerViews.current.add(banner.id);
      void trackDiscoveryEvent("banner_view", { banner_id: banner.id, target_device: device, position });
    });
  }, [banners, device]);

  if (isError) return <div className="mx-auto max-w-7xl px-4 py-8 text-center text-sm text-muted-foreground">Não foi possível carregar os banners. <Button variant="outline" size="sm" onClick={() => void refetch()}>Tentar novamente</Button></div>;
  if (!banners || banners.length === 0) return null;

  return (
    <section className="py-8 px-4 max-w-7xl mx-auto w-full">
      <Carousel className="w-full overflow-hidden rounded-[2.5rem] border border-glass-border shadow-2xl">
        <CarouselContent>{banners.map((banner) => (
          <CarouselItem key={banner.id}>
            <div className="group relative aspect-video overflow-hidden bg-[#071426] sm:aspect-[16/9] md:aspect-[24/7]">
              <img src={banner.image_url} alt={banner.title || "Banner de descoberta RUBI"} loading="lazy" decoding="async" sizes="(max-width: 768px) 100vw, 1200px" className="h-full w-full object-contain sm:object-cover transition-transform duration-700 group-hover:scale-[1.025]" />
              <div className="absolute inset-0 flex items-center bg-gradient-to-t from-black/75 via-black/25 to-black/10 p-5 sm:bg-black/40 sm:p-8 md:p-16">
                <div className="max-w-xl space-y-3 sm:space-y-4">
                  <h2 className="text-2xl font-black uppercase italic leading-tight tracking-tighter text-white sm:text-4xl md:text-6xl">{banner.title}</h2>
                  {banner.link_url && ((banner.link_url.startsWith("/") && !banner.link_url.startsWith("//")) || /^https:\/\//i.test(banner.link_url)) && <Button asChild size="lg" className="rounded-xl px-5 font-black uppercase italic tracking-tighter shadow-2xl sm:px-8"><a href={banner.link_url} target={banner.link_url.startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer" onClick={() => { void trackDiscoveryEvent("promotion_click", { banner_id: banner.id, target_device: device }); }}>Ver seleção<ArrowRight className="ml-2 w-5 h-5" /></a></Button>}
                </div>
              </div>
            </div>
          </CarouselItem>
        ))}</CarouselContent>
        <CarouselPrevious className="left-2 h-8 w-8 border-white/10 bg-black/25 text-white backdrop-blur-md sm:left-8 sm:h-10 sm:w-10" />
        <CarouselNext className="right-2 h-8 w-8 border-white/10 bg-black/25 text-white backdrop-blur-md sm:right-8 sm:h-10 sm:w-10" />
      </Carousel>
    </section>
  );
}