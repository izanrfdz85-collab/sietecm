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
}

const VideoCard = ({ video, onOpen, compact = false, active = false }: Props) => {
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
    <button type="button" onClick={() => onOpen(video)} className="group block w-full text-left">
      <div className="media-frame aspect-video">
        <Thumb video={video} dim={expired} />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-deep/80 via-transparent to-transparent" />

        {/* Botón play al pasar el ratón / foco por teclado */}
        <div className="absolute inset-0 z-10 flex items-center justify-center opacity-0 transition-opacity duration-200 ease-brand group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow">
            <Play size={20} className="ml-0.5 fill-current" />
          </span>
        </div>

        <div className="absolute left-2.5 top-2.5 z-10 flex gap-1.5">{badge}</div>

        {duration && (
          <span className="absolute bottom-2.5 right-2.5 z-10 rounded-md bg-surface-deep/85 px-1.5 py-0.5 text-meta font-semibold tabular-nums">
            {duration}
          </span>
        )}

        {expiringSoon && (
          <span className="absolute bottom-2.5 left-2.5 z-10 inline-flex items-center gap-1 rounded-md bg-surface-deep/85 px-1.5 py-0.5 text-meta font-semibold text-primary">
            <Clock size={12} />
            {left === 0 ? "Último día" : `${left} d`}
          </span>
        )}
      </div>

      <h3 className="mt-3 line-clamp-2 text-small font-semibold leading-snug transition-colors duration-200 ease-brand group-hover:text-primary">
        {video.title}
      </h3>
      <p className="mt-1 text-meta text-muted-foreground">
        {video.category ? `${video.category} · ` : ""}
        {formatDate(video.createdAt)}
      </p>
    </button>
  );
};

export default VideoCard;
