import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ListMusic,
  Music,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import type { AudioItem } from "@/hooks/useAudios";

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};

const Cover = ({ item, className }: { item: AudioItem; className?: string }) => (
  <div className={cn("overflow-hidden rounded-lg bg-background-deep", className)}>
    {item.cover ? (
      <img src={item.cover} alt="" className="h-full w-full object-cover" />
    ) : (
      <div className="flex h-full w-full items-center justify-center bg-gradient-brand-soft">
        <Music className="text-primary" size={20} />
      </div>
    )}
  </div>
);

interface MusicPlayerProps {
  queue: AudioItem[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}

const MusicPlayer = ({ queue, index, onIndexChange, onClose }: MusicPlayerProps) => {
  const mediaRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<"off" | "all" | "one">("off");
  const [expanded, setExpanded] = useState(false);
  const [showQueue, setShowQueue] = useState(false);

  const current = queue[index];

  const next = useCallback(() => {
    if (queue.length === 0) return;
    if (shuffle) {
      let r = index;
      while (queue.length > 1 && r === index) r = Math.floor(Math.random() * queue.length);
      onIndexChange(r);
      return;
    }
    onIndexChange((index + 1) % queue.length);
  }, [index, onIndexChange, queue.length, shuffle]);

  const prev = () => {
    if (mediaRef.current && mediaRef.current.currentTime > 3) {
      mediaRef.current.currentTime = 0;
      return;
    }
    onIndexChange((index - 1 + queue.length) % queue.length);
  };

  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;
    el.load();
    el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [current?.id]);

  useEffect(() => {
    const el = mediaRef.current;
    if (el) el.volume = muted ? 0 : volume;
  }, [volume, muted]);

  const toggle = () => {
    const el = mediaRef.current;
    if (!el) return;
    if (el.paused) el.play().then(() => setPlaying(true)).catch(() => undefined);
    else {
      el.pause();
      setPlaying(false);
    }
  };

  const onEnded = () => {
    if (repeat === "one" && mediaRef.current) {
      mediaRef.current.currentTime = 0;
      mediaRef.current.play();
      return;
    }
    if (repeat === "off" && index === queue.length - 1 && !shuffle) {
      setPlaying(false);
      return;
    }
    next();
  };

  /* Atajos de teclado */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        toggle();
      }
      if (e.code === "ArrowRight" && e.shiftKey) next();
      if (e.code === "ArrowLeft" && e.shiftKey) prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const isVideo = current?.mediaKind === "video";
  const VolIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const RepeatIcon = repeat === "one" ? Repeat1 : Repeat;

  const upNext = useMemo(
    () => queue.map((item, i) => ({ item, i })).filter(({ i }) => i !== index),
    [queue, index],
  );

  if (!current) return null;

  return (
    <>
      {/* Vista "Reproduciendo ahora" a pantalla completa */}
      <div
        className={cn(
          "fixed inset-0 z-[60] transition-transform duration-500 ease-brand",
          expanded ? "translate-y-0" : "pointer-events-none translate-y-full",
        )}
        aria-hidden={!expanded}
      >
        <div className="absolute inset-0 bg-background-deep">
          {current.cover && (
            <img
              src={current.cover}
              alt=""
              className="h-full w-full scale-110 object-cover opacity-25 blur-3xl"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-background-deep/70 via-background/85 to-background-deep" />
        </div>

        <div className="relative flex h-full flex-col">
          <div className="flex items-center justify-between px-5 py-4">
            <button
              onClick={() => setExpanded(false)}
              aria-label="Minimizar reproductor"
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-foreground/10"
            >
              <ChevronDown size={22} />
            </button>
            <span className="label-museo text-muted-foreground">Reproduciendo ahora</span>
            <button
              onClick={() => setShowQueue((q) => !q)}
              aria-label="Ver cola de reproducción"
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-full hover:bg-foreground/10",
                showQueue && "text-primary",
              )}
            >
              <ListMusic size={20} />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 px-6 pb-8">
            {showQueue ? (
              <div className="w-full max-w-2xl flex-1 overflow-y-auto no-scrollbar">
                <h2 className="text-h4 mb-3">A continuación</h2>
                <div className="space-y-1">
                  {upNext.map(({ item, i }) => (
                    <button
                      key={item.id}
                      onClick={() => onIndexChange(i)}
                      className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-foreground/8"
                    >
                      <Cover item={item} className="h-11 w-11 shrink-0" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-small font-museo font-bold">{item.title}</span>
                        <span className="block truncate text-meta text-muted-foreground">
                          {item.artist || item.category || "CuencasTV"}
                        </span>
                      </span>
                      <span className="text-meta text-muted-foreground">{fmt(item.durationSeconds ?? 0)}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="aspect-square w-full max-w-[22rem] overflow-hidden rounded-2xl shadow-float">
                  <Cover item={current} className="h-full w-full rounded-2xl" />
                </div>
                <div className="text-center">
                  <h1 className="text-h2">{current.title}</h1>
                  <p className="mt-2 text-muted-foreground">
                    {current.artist || "CuencasTV"}
                    {current.category ? ` · ${current.category}` : ""}
                  </p>
                </div>
              </>
            )}

            <div className="w-full max-w-2xl">
              <Slider
                value={[progress]}
                max={duration || 100}
                step={1}
                onValueChange={([v]) => {
                  if (mediaRef.current) mediaRef.current.currentTime = v;
                  setProgress(v);
                }}
                aria-label="Progreso"
              />
              <div className="mt-2 flex justify-between text-meta text-muted-foreground">
                <span>{fmt(progress)}</span>
                <span>{fmt(duration)}</span>
              </div>

              <div className="mt-4 flex items-center justify-center gap-4">
                <button
                  onClick={() => setShuffle((s) => !s)}
                  aria-label="Aleatorio"
                  className={cn("p-2.5 text-muted-foreground hover:text-foreground", shuffle && "text-primary")}
                >
                  <Shuffle size={20} />
                </button>
                <button onClick={prev} aria-label="Anterior" className="p-2.5 hover:text-primary">
                  <SkipBack size={26} className="fill-current" />
                </button>
                <button
                  onClick={toggle}
                  aria-label={playing ? "Pausar" : "Reproducir"}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-brand text-primary-foreground shadow-glow"
                >
                  {playing ? <Pause size={26} className="fill-current" /> : <Play size={26} className="ml-1 fill-current" />}
                </button>
                <button onClick={next} aria-label="Siguiente" className="p-2.5 hover:text-primary">
                  <SkipForward size={26} className="fill-current" />
                </button>
                <button
                  onClick={() => setRepeat(repeat === "off" ? "all" : repeat === "all" ? "one" : "off")}
                  aria-label="Repetir"
                  className={cn(
                    "p-2.5 text-muted-foreground hover:text-foreground",
                    repeat !== "off" && "text-primary",
                  )}
                >
                  <RepeatIcon size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Barra inferior persistente */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--glass-border)] bg-[hsl(var(--background)/0.72)] shadow-[0_-8px_32px_hsl(var(--background-deep)/0.6)] backdrop-blur-2xl backdrop-saturate-150 supports-[not(backdrop-filter:blur(0))]:bg-background">
        {/* Progreso fino en la parte superior de la barra */}
        <div className="absolute left-0 right-0 top-0 h-[3px] bg-foreground/10">
          <div
            className="h-full bg-gradient-brand transition-[width] duration-200"
            style={{ width: `${duration ? (progress / duration) * 100 : 0}%` }}
          />
        </div>

        <div className="shell flex items-center gap-3 py-3">
          <button
            onClick={() => setExpanded(true)}
            className="flex min-w-0 flex-1 items-center gap-3 text-left"
            aria-label="Abrir reproductor completo"
          >
            <Cover item={current} className="h-12 w-12 shrink-0" />
            <span className="min-w-0">
              <span className="block truncate text-small font-museo font-bold">{current.title}</span>
              <span className="block truncate text-meta text-muted-foreground">
                {current.artist || "CuencasTV"}
              </span>
            </span>
          </button>

          <div className="flex items-center gap-1 md:gap-2">
            <button onClick={prev} aria-label="Anterior" className="hidden p-2 hover:text-primary sm:block">
              <SkipBack size={20} className="fill-current" />
            </button>
            <button
              onClick={toggle}
              aria-label={playing ? "Pausar" : "Reproducir"}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-brand text-primary-foreground"
            >
              {playing ? <Pause size={18} className="fill-current" /> : <Play size={18} className="ml-0.5 fill-current" />}
            </button>
            <button onClick={next} aria-label="Siguiente" className="p-2 hover:text-primary">
              <SkipForward size={20} className="fill-current" />
            </button>
          </div>

          <div className="hidden flex-1 items-center gap-3 lg:flex">
            <span className="text-meta text-muted-foreground tabular-nums">{fmt(progress)}</span>
            <Slider
              className="flex-1"
              value={[progress]}
              max={duration || 100}
              step={1}
              onValueChange={([v]) => {
                if (mediaRef.current) mediaRef.current.currentTime = v;
                setProgress(v);
              }}
              aria-label="Progreso"
            />
            <span className="text-meta text-muted-foreground tabular-nums">{fmt(duration)}</span>
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            <button onClick={() => setMuted((m) => !m)} aria-label="Silenciar" className="p-2 hover:text-primary">
              <VolIcon size={18} />
            </button>
            <Slider
              className="w-24"
              value={[muted ? 0 : volume * 100]}
              max={100}
              step={1}
              onValueChange={([v]) => {
                setMuted(false);
                setVolume(v / 100);
              }}
              aria-label="Volumen"
            />
            <button
              onClick={() => setExpanded(true)}
              aria-label="Ampliar reproductor"
              className="p-2 hover:text-primary"
            >
              <ChevronUp size={18} />
            </button>
          </div>

          <button
            onClick={onClose}
            aria-label="Cerrar reproductor"
            className="p-2 text-muted-foreground hover:text-destructive"
          >
            <X size={18} />
          </button>
        </div>

        {/* Elemento multimedia: sirve tanto para audio como para vídeo remasterizado */}
        <video
          ref={mediaRef}
          src={current.url ?? undefined}
          playsInline
          className={cn(
            "mx-auto w-full max-w-3xl rounded-t-xl bg-black",
            isVideo && expanded ? "block" : "hidden",
          )}
          onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onEnded={onEnded}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      </div>
    </>
  );
};

export default MusicPlayer;
