import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import {newRubiVideoWatchCoverage,markRubiVideoSeek,observeRubiVideoWatch} from "@/lib/rubi-video-watch-coverage";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  className?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  onEnded?: () => void;
  onStart?: () => void;
  onComplete?: () => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
}

export function VideoPlayer({
  src,
  poster,
  className,
  autoPlay = false,
  muted = true,
  loop = true,
  onEnded,
  onStart,
  onComplete,
  onTimeUpdate
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(muted);
  const [progress, setProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const watchCoverageRef = useRef(newRubiVideoWatchCoverage(0));

  useEffect(() => {
    watchCoverageRef.current=newRubiVideoWatchCoverage(0);
    setStarted(false);
    setCompleted(false);
  },[src]);

  useEffect(() => {
    if (typeof window === 'undefined' || !containerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.6 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const prefersReducedMotion = typeof window !== "undefined"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (isVisible && autoPlay && !prefersReducedMotion) {
      document.querySelectorAll("video").forEach((candidate) => {
        if (candidate !== video) candidate.pause();
      });
      video.play().catch(() => {
        setIsPlaying(false);
      });
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, [isVisible, autoPlay]);

  useEffect(() => {
    const syncFullscreenState = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", syncFullscreenState);
    return () => document.removeEventListener("fullscreenchange", syncFullscreenState);
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
    } else {
      document.querySelectorAll("video").forEach((candidate) => {
        if (candidate !== video) candidate.pause();
      });
      void video.play().catch(() => setIsPlaying(false));
    }
    setIsPlaying(!isPlaying);
  };

  const toggleFullscreen = async (event: React.MouseEvent) => {
    event.stopPropagation();
    const container = containerRef.current;
    if (!container) return;
    try {
      if (document.fullscreenElement === container) {
        await document.exitFullscreen();
      } else if (!document.fullscreenElement) {
        await container.requestFullscreen();
      }
    } catch {
      const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
      video?.webkitEnterFullscreen?.();
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (video) {
      const currentTime = video.currentTime;
      const duration = video.duration;
      
      if (typeof duration === 'number' && !isNaN(duration) && duration > 0) {
        setProgress((currentTime / duration) * 100);
        
        // Track unique timeline coverage; manual seeking never counts as viewing.
        const watched=observeRubiVideoWatch(watchCoverageRef.current,currentTime,duration);
        if(!started&&watched.started){
          setStarted(true);
          onStart?.();
        }
        if(!completed&&watched.completed){
          setCompleted(true);
          onComplete?.();
        }

        onTimeUpdate?.(currentTime, duration);
      }
    }
  };

  const handleSeek = (value: number[]) => {
    const video = videoRef.current;
    if (video && value.length > 0) {
      const duration = video.duration;
      if (typeof duration === 'number' && !isNaN(duration) && duration > 0) {
        const val = value[0] ?? 0;
        const time = (val / 100) * duration;
        video.currentTime = time;
        setProgress(val);
      }
    }
  };

  return (
    <div 
      ref={containerRef}
      className={cn(
        "relative w-full aspect-[9/16] bg-black rounded-3xl overflow-hidden group border border-glass-border shadow-2xl transition-all duration-500",
        className
      )}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        className="w-full h-full object-cover"
        muted={isMuted}
        loop={loop}
        playsInline
        onTimeUpdate={handleTimeUpdate}
        onSeeking={()=>markRubiVideoSeek(watchCoverageRef.current)}
        onEnded={onEnded}
        onClick={togglePlay}
      />

      {/* Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity pointer-events-none" />

      {/* Controls (always visible on touch devices) */}
      <div className="absolute bottom-0 left-0 right-0 p-6 space-y-4 translate-y-0 opacity-100 md:translate-y-4 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 transition-all duration-300">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon"
              type="button"
              aria-label={isPlaying ? "Pausar vídeo" : "Reproduzir vídeo"}
              onClick={(e) => { e.stopPropagation(); togglePlay(); }}
              className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 text-white pointer-events-auto"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
            </Button>
            
            <Button 
              variant="ghost" 
              size="icon"
              type="button"
              aria-label={isMuted ? "Ativar áudio" : "Silenciar vídeo"}
              aria-pressed={isMuted}
              onClick={toggleMute}
              className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 text-white pointer-events-auto"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={isFullscreen ? "Sair da tela cheia" : "Abrir tela cheia"}
            aria-pressed={isFullscreen}
            onClick={toggleFullscreen}
            className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 text-white pointer-events-auto"
          >
            {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
          </Button>
        </div>

        <Slider
          value={[progress]}
          max={100}
          step={0.1}
          onValueChange={handleSeek}
          aria-label="Progresso do vídeo"
          className="cursor-pointer pointer-events-auto"
        />
      </div>

      {/* Big Play Button when paused */}
      {!isPlaying && (
        <button
          type="button"
          aria-label="Reproduzir vídeo"
          onClick={togglePlay}
          className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
        >
          <span className="w-20 h-20 rounded-full bg-primary/20 backdrop-blur-xl flex items-center justify-center border border-primary/30 text-white shadow-2xl scale-100 hover:scale-110 transition-transform">
            <Play className="w-10 h-10 fill-current ml-1.5" aria-hidden="true" />
          </span>
        </button>
      )}
    </div>
  );
}