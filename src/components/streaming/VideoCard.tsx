import { Clock, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  daysUntilExpiry,
  formatDate,
  formatDuration,
  isVideoExpired,
  type Video,
} from "@/hooks/useVideos";
import Thumb from "./Thumb";

/** Ventana (en días) en la que se avisa de que un contenido va a caducar. */
export const EXPIRING_SOON_DAYS = 14;

export const isNewVideo = (video: Pick<Video, "createdAt">, days = 7) =>
  Date.now() - new Date(video.createdAt).getTime() < days * 86_400_000;

interface Props {
  video: Video;
  onOpen: (video: Video) => void;
  /** Variante horizontal compacta (lista lateral del reproductor). */
  compact?: boolean;
  active?: boolean;
  /** Fracción vista (0–1) para pintar la barra de "continuar viendo". */
  progress?: number;
}

const VideoCard = ({ video, onOpen, compact = false, active = false, progress = 0 }: Props) => {
  const duration = formatDuration(video.durationSeconds);
  const expired = isVideoExpired(video);
  const left = daysUntilExpiry(video);
  const expiringSoon = !expired && left !== null && left <= EXPIRING_SOON_DAYS;
  const fresh = !expired && isNewVideo(video);

  const badge = expired ? (
    <span className="badge-cat bg-destructive/90 text-white border-transparent">Caducado</span>
  ) : fresh ? (
    <span className="badge-cat bg-primary text-primary-foreground border-transparent">Nuevo</span>
  ) : null;

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => onOpen(video)}
        aria-current={active ? "true" : undefined}
        className={cn(
          "group flex w-full gap-3 rounded-lg p-2 text-left transition-colors duration-200 ease-brand hover:bg-muted/60",
          active && "bg-primary/10 ring-1 ring-primary/30",
        )}
      >
        <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-md border border-border sm:w-40">
          <Thumb video={video} dim={expired} />
          {duration && (
            <span className="absolute bottom-1 right-1 rounded bg-surface-deep/85 px-1 py-0.5 text-[10px] font-semibold tabular-nums">
              {duration}
            </span>
          )}
        </div>
        <div className="min-w-0 py-0.5">
          <p className="line-clamp-2 text-small font-semibold leading-snug transition-colors group-hover:text-primary">
            {video.title}
          </p>
          <p className="mt-1 text-meta text-muted-foreground">
            {video.category ? `${video.category} · ` : ""}
            {formatDate(video.createdAt)}
          </p>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onOpen(video)}
      className="group relative block w-full rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="relative aspect-video overflow-hidden rounded-xl bg-surface-deep ring-1 ring-white/10 transition-all duration-300 ease-brand group-hover:z-10 group-hover:scale-[1.05] group-hover:shadow-float group-hover:ring-primary/60 group-focus-visible:scale-[1.05]">
        <Thumb video={video} dim={expired} className="transition-transform duration-500 ease-brand group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        <div className="absolute left-2.5 top-2.5 z-10 flex gap-1.5">{badge}</div>

        {/* Play al pasar el ratón */}
        <div className="absolute inset-0 z-10 flex items-center justify-center opacity-0 transition-opacity duration-200 ease-brand group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-black shadow-lg backdrop-blur">
            <Play size={20} className="ml-0.5 fill-current" />
          </span>
        </div>

        {/* Título dentro de la imagen */}
        <div className="absolute inset-x-0 bottom-0 z-10 p-3">
          <h3 className="line-clamp-2 text-small font-semibold leading-snug text-white [text-shadow:0_1px_8px_rgb(0_0_0/0.6)]">
            {video.title}
          </h3>
          <p className="mt-1 flex items-center gap-2 text-meta text-white/70">
            {video.category && <span className="truncate">{video.category}</span>}
            {duration && <span className="shrink-0 tabular-nums">{duration}</span>}
            {expiringSoon && (
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary">
                <Clock size={11} />
                {left === 0 ? "Último día" : `${left} d`}
              </span>
            )}
          </p>
        </div>

        {progress > 0 && (
          <div className="absolute inset-x-0 bottom-0 z-20 h-1 bg-white/25">
            <div
              className="h-full bg-gradient-brand"
              style={{ width: `${Math.min(100, Math.round(progress * 100))}%` }}
            />
          </div>
        )}
      </div>
    </button>
  );
};

export default VideoCard;
