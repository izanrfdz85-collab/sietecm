import { useEffect, useState } from "react";
import { Clock, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  daysUntilExpiry,
  formatDuration,
  type Video,
} from "@/hooks/useVideos";
import Thumb from "./Thumb";
import { EXPIRING_SOON_DAYS } from "./VideoCard";

const ROTATE_MS = 14000;
/* Tramo del vídeo que se reproduce como adelanto (segundos) */
const PREVIEW_START = 4;
const PREVIEW_END = 26;

/** Destacado principal de A la Carta: imagen a sangre, título y llamada a la acción. */
const HeroBanner = ({ videos, onOpen }: { videos: Video[]; onOpen: (v: Video) => void }) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [previewReady, setPreviewReady] = useState(false);
  const count = videos.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), ROTATE_MS);
    return () => clearInterval(id);
  }, [count, paused, index]);

  useEffect(() => setPreviewReady(false), [index]);

  if (count === 0) return null;
  const current = videos[Math.min(index, count - 1)];
  /* El adelanto solo se carga con ratón (no en móvil, para no gastar datos) y sin 'reducir movimiento' */
  const canPreview =
    !!current.url &&
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = formatDuration(current.durationSeconds);
  const left = daysUntilExpiry(current);
  const expiringSoon = left !== null && left >= 0 && left <= EXPIRING_SOON_DAYS;

  return (
    <section
      className="relative isolate flex min-h-[460px] items-end overflow-hidden border-b border-border pt-32 md:min-h-[72vh]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carrusel"
      aria-label="Contenidos destacados"
    >
      <div key={current.id} className="absolute inset-0 -z-10 animate-fade-in">
        <Thumb video={current} />
        {canPreview && (
          <video
            src={`${current.url}#t=${PREVIEW_START}`}
            muted
            autoPlay
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            onPlaying={() => setPreviewReady(true)}
            onTimeUpdate={(e) => {
              if (e.currentTarget.currentTime > PREVIEW_END) e.currentTarget.currentTime = PREVIEW_START;
            }}
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-opacity duration-1000",
              previewReady ? "opacity-100" : "opacity-0",
            )}
          />
        )}
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/55 to-background/5" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background/90 via-background/40 to-transparent" />

      <div className="shell pb-14 md:pb-24">
        <div key={current.id} className="max-w-3xl animate-fade-in-up">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="badge-cat">Destacado</span>
            {current.category && <span className="label-museo text-foreground/75">{current.category}</span>}
          </div>

          <h1 className="text-h1 md:text-h1-lg">{current.title}</h1>

          {current.description && (
            <p className="mt-4 line-clamp-3 max-w-xl text-body text-foreground/75">
              {current.description}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-small text-foreground/70">
            {duration && <span className="tabular-nums">{duration}</span>}
            {expiringSoon && (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <Clock size={14} />
                {left === 0 ? "Último día disponible" : `Disponible ${left} días más`}
              </span>
            )}
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Button size="lg" onClick={() => onOpen(current)}>
              <Play className="fill-current" /> Ver ahora
            </Button>
          </div>
        </div>

        {count > 1 && (
          <div className="mt-8 flex gap-2" role="tablist" aria-label="Seleccionar destacado">
            {videos.map((v, i) => (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Destacado ${i + 1}: ${v.title}`}
                onClick={() => setIndex(i)}
                className="group py-2"
              >
                <span
                  className={cn(
                    "block h-1 rounded-full transition-all duration-300 ease-brand",
                    i === index ? "w-10 bg-primary" : "w-5 bg-foreground/30 group-hover:bg-foreground/60",
                  )}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default HeroBanner;
