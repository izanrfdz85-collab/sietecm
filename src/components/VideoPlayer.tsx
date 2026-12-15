import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Captions,
  Controls,
  Gesture,
  MediaPlayer,
  MediaProvider,
  Poster,
  TimeSlider,
  Track,
  VolumeSlider,
  useMediaPlayer,
  useMediaRemote,
  useMediaState,
  type MediaPlayerInstance,
} from "@vidstack/react";
import "@vidstack/react/player/styles/base.css";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  FastForward,
  Gauge,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  Subtitles,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import LiquidGlass from "@/components/liquid-glass/LiquidGlass";
import { readProgress, writeProgress } from "@/lib/watchProgress";

/* -------------------------------------------------------------------------- */
/* API pública                                                                 */
/* -------------------------------------------------------------------------- */

export interface NextUp {
  title: string;
  thumbnail?: string | null;
  onPlay: () => void;
}

interface VideoPlayerProps {
  src?: string | null;
  youtubeId?: string | null;
  poster?: string;
  autoPlay?: boolean;
  title?: string;
  className?: string;
  /** URL de una pista .vtt de subtítulos en español (opcional). */
  subtitlesUrl?: string | null;
  /** Identificador estable del contenido para recordar por dónde iba el espectador. */
  progressKey?: string;
  /** Siguiente contenido: al terminar se ofrece con cuenta atrás. */
  nextUp?: NextUp;
  /** Emisión en directo (HLS): sin barra de tiempo ni saltos, con indicador EN DIRECTO. */
  live?: boolean;
}

/* -------------------------------------------------------------------------- */
/* Utilidades                                                                  */
/* -------------------------------------------------------------------------- */

const formatTime = (value: number) => {
  if (!Number.isFinite(value) || value < 0) value = 0;
  const h = Math.floor(value / 3600);
  const m = Math.floor((value % 3600) / 60);
  const s = Math.floor(value % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
};

const iconBtn =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white outline-none transition-[background-color,transform,color] duration-150 ease-brand hover:bg-white/15 active:scale-90 focus-visible:ring-2 focus-visible:ring-primary sm:h-11 sm:w-11";

/* -------------------------------------------------------------------------- */
/* Botones                                                                     */
/* -------------------------------------------------------------------------- */

const PlayPauseButton = ({ size = "md" }: { size?: "md" | "xl" }) => {
  const paused = useMediaState("paused");
  const ended = useMediaState("ended");
  const remote = useMediaRemote();
  const Icon = ended ? RotateCcw : paused ? Play : Pause;
  const label = ended ? "Volver a ver" : paused ? "Reproducir" : "Pausar";
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => (paused || ended ? remote.play() : remote.pause())}
      className={cn(
        iconBtn,
        size === "xl" &&
          "h-16 w-16 bg-primary text-primary-foreground shadow-glow transition-transform hover:scale-105 hover:bg-primary sm:h-16 sm:w-16",
      )}
    >
      <Icon
        size={size === "xl" ? 28 : 22}
        className={cn(Icon !== RotateCcw && "fill-current", Icon === Play && size === "xl" && "ml-0.5")}
      />
    </button>
  );
};

const SkipButton = ({ seconds, size = "md" }: { seconds: -10 | 10; size?: "md" | "lg" }) => {
  const time = useMediaState("currentTime");
  const duration = useMediaState("duration");
  const remote = useMediaRemote();
  const Icon = seconds < 0 ? RotateCcw : RotateCw;
  return (
    <button
      type="button"
      aria-label={seconds < 0 ? "Retroceder 10 segundos" : "Adelantar 10 segundos"}
      title={seconds < 0 ? "Retroceder 10 s" : "Adelantar 10 s"}
      onClick={() => {
        const max = Number.isFinite(duration) && duration > 0 ? duration : Infinity;
        remote.seek(Math.min(max, Math.max(0, time + seconds)));
      }}
      className={cn(iconBtn, "relative", size === "lg" && "h-12 w-12 sm:h-12 sm:w-12")}
    >
      <Icon size={size === "lg" ? 26 : 21} strokeWidth={1.8} />
      <span className="absolute text-[8px] font-semibold leading-none tabular-nums">10</span>
    </button>
  );
};

const VolumeControls = () => {
  const muted = useMediaState("muted");
  const volume = useMediaState("volume");
  const remote = useMediaRemote();
  const Icon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  return (
    <div className="group/vol flex items-center">
      <button
        type="button"
        aria-label={muted ? "Activar sonido" : "Silenciar"}
        title={muted ? "Activar sonido (m)" : "Silenciar (m)"}
        onClick={() => (muted ? remote.unmute() : remote.mute())}
        className={iconBtn}
      >
        <Icon size={21} />
      </button>
      <VolumeSlider.Root
        aria-label="Volumen"
        className="relative hidden h-10 w-0 touch-none select-none items-center opacity-0 outline-none transition-all duration-200 ease-brand focus-within:w-24 focus-within:opacity-100 group-hover/vol:w-24 group-hover/vol:opacity-100 sm:flex"
      >
        <VolumeSlider.Track className="relative mx-2 h-1 w-full rounded-full bg-white/25">
          <VolumeSlider.TrackFill className="absolute left-0 top-0 h-full w-[var(--slider-fill)] rounded-full bg-white" />
        </VolumeSlider.Track>
        <VolumeSlider.Thumb className="absolute left-[var(--slider-fill)] h-3 w-3 -translate-x-1/2 rounded-full bg-white shadow" />
      </VolumeSlider.Root>
    </div>
  );
};

const FullscreenButton = () => {
  const active = useMediaState("fullscreen");
  const can = useMediaState("canFullscreen");
  const remote = useMediaRemote();
  if (!can) return null;
  return (
    <button
      type="button"
      aria-label={active ? "Salir de pantalla completa" : "Pantalla completa"}
      title={active ? "Salir de pantalla completa (f)" : "Pantalla completa (f)"}
      onClick={() => (active ? remote.exitFullscreen() : remote.enterFullscreen())}
      className={iconBtn}
    >
      {active ? <Minimize size={21} /> : <Maximize size={21} />}
    </button>
  );
};

const PipButton = () => {
  const can = useMediaState("canPictureInPicture");
  const active = useMediaState("pictureInPicture");
  const remote = useMediaRemote();
  if (!can) return null;
  return (
    <button
      type="button"
      aria-label={active ? "Salir de imagen en imagen" : "Imagen en imagen"}
      title="Imagen en imagen"
      onClick={() => (active ? remote.exitPictureInPicture() : remote.enterPictureInPicture())}
      className={cn(iconBtn, "hidden sm:flex", active && "text-primary")}
    >
      <PictureInPicture2 size={20} />
    </button>
  );
};

const CaptionsButton = () => {
  const tracks = useMediaState("textTracks");
  const track = useMediaState("textTrack");
  const remote = useMediaRemote();
  if (!tracks || tracks.length === 0) return null;
  const on = !!track;
  return (
    <button
      type="button"
      aria-label={on ? "Desactivar subtítulos" : "Activar subtítulos"}
      title={on ? "Desactivar subtítulos (c)" : "Activar subtítulos (c)"}
      aria-pressed={on}
      onClick={() => remote.toggleCaptions()}
      className={cn(iconBtn, "relative", on && "text-primary")}
    >
      <Subtitles size={21} />
      {on && <span className="absolute bottom-1.5 h-0.5 w-4 rounded-full bg-primary" />}
    </button>
  );
};

/* -------------------------------------------------------------------------- */
/* Tiempo y barra de progreso                                                  */
/* -------------------------------------------------------------------------- */

const TitleBar = ({ title }: { title?: string }) => {
  const paused = useMediaState("paused");
  const started = useMediaState("started");
  const visible = !!title && (paused || !started);
  return (
    <Controls.Group
      className={cn(
        "bg-gradient-to-b from-black/70 to-transparent px-4 pb-12 pt-3 transition-opacity duration-300 ease-brand sm:px-6",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      {title && (
        <p className="line-clamp-1 text-sm font-semibold tracking-tight text-white sm:text-lg">{title}</p>
      )}
    </Controls.Group>
  );
};

/** Indicador central de pausa (el clic en cualquier punto reanuda). */
const PausedOverlay = () => {
  const paused = useMediaState("paused");
  const started = useMediaState("started");
  const ended = useMediaState("ended");
  const error = useMediaState("error");
  if (!paused || !started || ended || error) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-10 hidden items-center justify-center animate-fade-in [@media(pointer:fine)]:flex">
      <LiquidGlass padding="0" cornerRadius={999} displacementScale={45} className="shadow-glow">
        <span className="flex h-[4.5rem] w-[4.5rem] items-center justify-center text-white">
          <Play size={30} className="ml-1 fill-current" />
        </span>
      </LiquidGlass>
    </div>
  );
};

const LiveBadge = () => (
  <span className="ml-2 inline-flex select-none items-center gap-2 whitespace-nowrap text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-white">
    <span className="h-2 w-2 animate-pulse-soft rounded-full bg-destructive" />
    En directo
  </span>
);

const Clock = () => {
  const time = useMediaState("currentTime");
  const duration = useMediaState("duration");
  return (
    <span className="ml-1 select-none whitespace-nowrap text-[0.8125rem] font-medium tabular-nums text-white/90">
      {formatTime(time)}
      <span className="mx-1 text-white/40">/</span>
      <span className="text-white/65">{formatTime(duration)}</span>
    </span>
  );
};

const ProgressBar = () => (
  <TimeSlider.Root
    aria-label="Progreso del vídeo"
    className="group/time relative flex h-6 w-full touch-none select-none items-center outline-none"
  >
    <TimeSlider.Track className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/25 transition-[height] duration-150 ease-brand group-hover/time:h-2 group-data-[dragging]/time:h-2">
      {/* Lo ya cargado */}
      <TimeSlider.Progress className="absolute left-0 top-0 h-full w-[var(--slider-progress)] rounded-full bg-white/35" />
      {/* Lo ya visto, con el degradado de marca */}
      <TimeSlider.TrackFill className="absolute left-0 top-0 h-full w-[var(--slider-fill)] rounded-full bg-gradient-brand" />
    </TimeSlider.Track>
    <TimeSlider.Thumb className="absolute left-[var(--slider-fill)] h-4 w-4 -translate-x-1/2 rounded-full bg-white shadow-glow ring-2 ring-primary transition-transform duration-150 [@media(hover:hover)]:scale-0 [@media(hover:hover)]:group-hover/time:scale-100 group-data-[dragging]/time:scale-110 group-focus-visible/time:scale-100" />
    <TimeSlider.Preview
      className="pointer-events-none flex flex-col items-center opacity-0 transition-opacity duration-150 data-[visible]:opacity-100"
      offset={14}
    >
      <TimeSlider.Value className="rounded-md bg-black/85 px-2 py-1 text-[0.75rem] font-medium tabular-nums text-white" />
    </TimeSlider.Preview>
  </TimeSlider.Root>
);

/* -------------------------------------------------------------------------- */
/* Menú de ajustes (panel con subpáginas)                                      */
/* -------------------------------------------------------------------------- */

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const speedLabel = (v: number) => (v === 1 ? "Normal" : `${v}×`);

type Page = "main" | "speed" | "quality";

const MenuItem = ({
  icon: Icon,
  label,
  value,
  onClick,
}: {
  icon: typeof Gauge;
  label: string;
  value: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    role="menuitem"
    onClick={onClick}
    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[0.875rem] text-white outline-none transition-colors hover:bg-white/10 focus-visible:bg-white/10"
  >
    <Icon size={18} className="text-white/70" />
    <span className="flex-1">{label}</span>
    <span className="text-white/60">{value}</span>
    <ChevronRight size={16} className="text-white/40" />
  </button>
);

const Option = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    role="menuitemradio"
    aria-checked={active}
    onClick={onClick}
    className={cn(
      "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-[0.875rem] outline-none transition-colors hover:bg-white/10 focus-visible:bg-white/10",
      active ? "text-primary" : "text-white/90",
    )}
  >
    {children}
    {active && <Check size={16} />}
  </button>
);

const SettingsMenu = () => {
  const qualities = useMediaState("qualities");
  const quality = useMediaState("quality");
  const autoQuality = useMediaState("autoQuality");
  const rate = useMediaState("playbackRate");
  const remote = useMediaRemote();
  const player = useMediaPlayer();
  const controlsVisible = useMediaState("controlsVisible");
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState<Page>("main");
  const wrapper = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const host = player?.el ?? null;

  const hasQualities = !!qualities && qualities.length > 1;
  const close = useCallback(() => {
    setOpen(false);
    setPage("main");
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!wrapper.current?.contains(target) && !menuRef.current?.contains(target)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open, close]);

  useEffect(() => {
    if (!controlsVisible) close();
  }, [controlsVisible, close]);

  const qualityLabel = autoQuality ? "Auto" : quality?.height ? `${quality.height}p` : "Auto";

  return (
    <div className="relative" ref={wrapper}>
      <button
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label="Ajustes"
        title="Ajustes"
        aria-haspopup="menu"
        aria-expanded={open}
        className={iconBtn}
      >
        <Settings
          size={21}
          className={cn("transition-transform duration-300 ease-brand", open && "rotate-90")}
        />
      </button>

      {open &&
        host &&
        createPortal(
        <div
          ref={menuRef}
          role="menu"
          className="absolute bottom-24 right-3 z-40 w-64 overflow-hidden rounded-2xl border border-white/15 bg-black/55 p-1.5 shadow-[0_16px_48px_rgba(0,0,0,0.5)] backdrop-blur-2xl backdrop-saturate-150 sm:bottom-28 sm:right-[max(1.5rem,calc((100%-56rem)/2+0.75rem))]"
        >
          {page === "main" && (
            <>
              <MenuItem
                icon={Gauge}
                label="Velocidad"
                value={speedLabel(rate)}
                onClick={() => setPage("speed")}
              />
              {hasQualities && (
                <MenuItem
                  icon={Settings}
                  label="Calidad"
                  value={qualityLabel}
                  onClick={() => setPage("quality")}
                />
              )}
            </>
          )}

          {page !== "main" && (
            <>
              <button
                type="button"
                onClick={() => setPage("main")}
                className="mb-1 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-[0.8125rem] font-semibold text-white/80 outline-none hover:bg-white/10 focus-visible:bg-white/10"
              >
                <ChevronLeft size={16} />
                {page === "speed" ? "Velocidad" : "Calidad"}
              </button>
              <div className="border-t border-white/10 pt-1">
                {page === "speed" &&
                  SPEEDS.map((v) => (
                    <Option
                      key={v}
                      active={rate === v}
                      onClick={() => {
                        remote.changePlaybackRate(v);
                        close();
                      }}
                    >
                      {speedLabel(v)}
                    </Option>
                  ))}
                {page === "quality" && hasQualities && (
                  <>
                    <Option
                      active={autoQuality}
                      onClick={() => {
                        remote.changeQuality(-1);
                        close();
                      }}
                    >
                      Auto
                    </Option>
                    {qualities!.map((q, i) => (
                      <Option
                        key={`${q.height}-${i}`}
                        active={!autoQuality && quality?.height === q.height}
                        onClick={() => {
                          remote.changeQuality(i);
                          close();
                        }}
                      >
                        {q.height}p
                      </Option>
                    ))}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      , host)}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Superposiciones de estado                                                   */
/* -------------------------------------------------------------------------- */

const BufferingSpinner = () => {
  const waiting = useMediaState("waiting");
  const canPlay = useMediaState("canPlay");
  const started = useMediaState("started");
  const error = useMediaState("error");
  if (error || (!waiting && (canPlay || !started))) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      <Loader2 size={44} strokeWidth={1.6} className="animate-spin text-white drop-shadow-lg" />
    </div>
  );
};

const StartOverlay = () => {
  const canPlay = useMediaState("canPlay");
  const started = useMediaState("started");
  const error = useMediaState("error");
  if (started || !canPlay || error) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[radial-gradient(ellipse_at_center,rgb(0_0_0/0.15),rgb(0_0_0/0.55))]">
      <span className="pointer-events-auto rounded-full ring-8 ring-primary/25 transition-shadow duration-300 hover:ring-primary/40">
        <PlayPauseButton size="xl" />
      </span>
    </div>
  );
};

const ErrorOverlay = ({ onRetry, live }: { onRetry: () => void; live?: boolean }) => {
  const error = useMediaState("error");
  if (!error) return null;
  return (
    <div
      role="alert"
      className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-black/85 px-6 text-center"
    >
      <AlertTriangle size={36} strokeWidth={1.5} className="text-destructive" />
      <div className="space-y-1">
        <p className="text-base font-semibold text-white">
          {live ? "La emisión no está disponible ahora mismo" : "No se ha podido reproducir el vídeo"}
        </p>
        <p className="mx-auto max-w-xs text-sm text-white/65">
          Comprueba tu conexión y vuelve a intentarlo. Si el problema continúa, recarga la página.
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <RotateCcw size={16} /> Reintentar
      </button>
    </div>
  );
};

/** Pantalla final con el siguiente vídeo y cuenta atrás. */
const NextUpOverlay = ({ next }: { next: NextUp }) => {
  const ended = useMediaState("ended");
  const [left, setLeft] = useState(8);
  const [cancelled, setCancelled] = useState(false);
  const onPlay = useRef(next.onPlay);
  onPlay.current = next.onPlay;

  useEffect(() => {
    if (!ended) {
      setLeft(8);
      setCancelled(false);
    }
  }, [ended]);

  useEffect(() => {
    if (!ended || cancelled) return;
    if (left <= 0) {
      onPlay.current();
      return;
    }
    const id = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(id);
  }, [ended, cancelled, left]);

  if (!ended) return null;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-md flex-col items-center gap-4 text-center">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-primary">
          {cancelled ? "Siguiente vídeo" : `Siguiente en ${left} s`}
        </p>
        {next.thumbnail && (
          <img
            src={next.thumbnail}
            alt=""
            className="aspect-video w-full max-w-xs rounded-lg object-cover ring-1 ring-white/15"
          />
        )}
        <p className="line-clamp-2 text-lg font-semibold leading-snug text-white">{next.title}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={next.onPlay}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Play size={16} className="fill-current" /> Reproducir ahora
          </button>
          {!cancelled && (
            <button
              type="button"
              onClick={() => setCancelled(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <X size={16} /> Cancelar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/** Aviso temporal cuando se retoma por donde se dejó. */
const ResumeNotice = ({ at, onRestart }: { at: number; onRestart: () => void }) => {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setVisible(false), 7000);
    return () => clearTimeout(id);
  }, []);
  if (!visible) return null;
  return (
    <div className="absolute left-3 top-3 z-30 flex items-center gap-3 rounded-lg bg-black/80 py-2 pl-3 pr-2 text-[0.8125rem] text-white shadow-lg backdrop-blur-md sm:left-4 sm:top-4">
      <FastForward size={15} className="text-primary" />
      <span>
        Continúas desde <strong className="tabular-nums">{formatTime(at)}</strong>
      </span>
      <button
        type="button"
        onClick={() => {
          onRestart();
          setVisible(false);
        }}
        className="rounded-md bg-white/15 px-2.5 py-1 text-[0.75rem] font-semibold transition-colors hover:bg-white/25"
      >
        Desde el principio
      </button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Reproductor                                                                 */
/* -------------------------------------------------------------------------- */

const SeekFlash = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-full bg-black/55 px-3 py-2 text-sm font-semibold tabular-nums opacity-0 transition-opacity duration-200 group-data-[triggered]/g:opacity-100">
    {children}
  </span>
);

const VideoPlayer = ({
  src,
  youtubeId,
  poster,
  autoPlay,
  title,
  className,
  subtitlesUrl,
  progressKey,
  nextUp,
  live = false,
}: VideoPlayerProps) => {
  const player = useRef<MediaPlayerInstance>(null);
  const [attempt, setAttempt] = useState(0);
  const [resumedAt, setResumedAt] = useState<number | null>(null);
  const restored = useRef(false);
  const lastSaved = useRef(0);

  /* Clave estable: la URL firmada cambia en cada carga, así que se descarta la query */
  const storageKey = live ? null : (progressKey ?? (youtubeId ? `yt:${youtubeId}` : src?.split("?")[0]) ?? null);

  /* Fachada de YouTube: no se monta el iframe hasta que se pide */
  const [ytActive, setYtActive] = useState(!!autoPlay);
  const ytPoster =
    poster ?? (youtubeId ? `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg` : undefined);

  if (youtubeId && !ytActive) {
    return (
      <button
        type="button"
        onClick={() => setYtActive(true)}
        aria-label={title ? `Reproducir ${title}` : "Reproducir vídeo"}
        className={cn("group relative block h-full w-full overflow-hidden bg-black", className)}
      >
        {ytPoster && (
          <img
            src={ytPoster}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover opacity-90 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow transition-transform duration-200 ease-brand group-hover:scale-105">
            <Play size={30} className="ml-1 fill-current" />
          </span>
        </span>
      </button>
    );
  }

  const source = live
    ? { src: src ?? "", type: "application/x-mpegurl" as const }
    : youtubeId
      ? `youtube/${youtubeId}`
      : (src ?? "");

  const handleCanPlay = () => {
    if (restored.current || !storageKey) return;
    restored.current = true;
    const saved = readProgress(storageKey);
    const el = player.current;
    if (!saved || !el) return;
    const total = el.duration;
    /* No se retoma si apenas había empezado o si quedaban menos de 15 s */
    if (saved < 10 || (Number.isFinite(total) && total - saved < 15)) return;
    el.currentTime = saved;
    setResumedAt(saved);
  };

  const handleTimeUpdate = ({ currentTime }: { currentTime: number }) => {
    if (!storageKey) return;
    if (Math.abs(currentTime - lastSaved.current) < 5) return;
    lastSaved.current = currentTime;
    writeProgress(storageKey, currentTime);
  };

  const restart = () => {
    if (player.current) player.current.currentTime = 0;
    if (storageKey) writeProgress(storageKey, null);
    setResumedAt(null);
  };

  return (
    <MediaPlayer
      key={attempt}
      ref={player}
      className={cn(
        "cas-player group relative h-full w-full overflow-hidden bg-black text-white [font-family:inherit]",
        "[&:not([data-controls])[data-playing]]:cursor-none",
        className,
      )}
      src={source}
      title={title}
      autoPlay={autoPlay || (!!youtubeId && ytActive)}
      streamType={live ? "live" : "on-demand"}
      controlsDelay={3000}
      muted={live && !!autoPlay}
      playsInline
      crossOrigin
      onCanPlay={handleCanPlay}
      onTimeUpdate={handleTimeUpdate}
      onEnded={() => storageKey && writeProgress(storageKey, null)}
      keyShortcuts={{
        togglePaused: "k Space",
        toggleMuted: "m",
        toggleCaptions: "c",
        toggleFullscreen: "f",
        seekBackward: "ArrowLeft j",
        seekForward: "ArrowRight l",
        volumeUp: "ArrowUp",
        volumeDown: "ArrowDown",
      }}
    >
      <MediaProvider>
        {poster && <Poster className="absolute inset-0 h-full w-full object-cover" src={poster} alt="" />}
        {!youtubeId && subtitlesUrl && (
          <Track src={subtitlesUrl} kind="subtitles" label="Español" language="es-ES" default={false} />
        )}
      </MediaProvider>

      {/* Gestos: clic = play/pausa · doble clic lateral = ±10 s · doble clic centro = pantalla completa.
          En táctil, un toque muestra u oculta los controles. */}
      <Gesture className="absolute inset-0 z-[5]" event="pointerup" action="toggle:paused" />
      <Gesture className="absolute inset-0 z-[5]" event="pointerup" action="toggle:controls" />
      <Gesture className="absolute inset-0 z-[5]" event="dblpointerup" action="toggle:fullscreen" />
      {!live && (
        <>
      <Gesture
        className="group/g absolute inset-y-0 left-0 z-[6] flex w-1/4 items-center justify-center"
        event="dblpointerup"
        action="seek:-10"
      >
        <SeekFlash>−10 s</SeekFlash>
      </Gesture>
      <Gesture
        className="group/g absolute inset-y-0 right-0 z-[6] flex w-1/4 items-center justify-center"
        event="dblpointerup"
        action="seek:10"
      >
        <SeekFlash>+10 s</SeekFlash>
      </Gesture>
        </>
      )}

      <Captions className="absolute inset-0 bottom-3 z-10 select-none transition-[bottom] duration-200 ease-brand group-data-[controls]:bottom-24 [--cue-bg-color:rgb(0_0_0/0.75)] [--cue-border-radius:6px] [--cue-font-size:clamp(14px,2.6vw,26px)]" />

      <BufferingSpinner />
      <StartOverlay />
      <PausedOverlay />
      <ErrorOverlay live={live} onRetry={() => setAttempt((a) => a + 1)} />
      {nextUp && <NextUpOverlay next={nextUp} />}
      {resumedAt !== null && <ResumeNotice at={resumedAt} onRestart={restart} />}

      <Controls.Root className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between opacity-0 transition-opacity duration-200 ease-brand data-[visible]:opacity-100">
        {/* Título: solo en pausa o antes de empezar, para no tapar el vídeo */}
        <TitleBar title={title} />

        {/* Controles centrales (solo pantallas táctiles) */}
        <Controls.Group className="pointer-events-none hidden items-center justify-center gap-8 [@media(pointer:coarse)]:flex">
          {!live && (
            <span className="pointer-events-auto">
              <SkipButton seconds={-10} size="lg" />
            </span>
          )}
          <span className="pointer-events-auto">
            <PlayPauseButton size="xl" />
          </span>
          {!live && (
            <span className="pointer-events-auto">
              <SkipButton seconds={10} size="lg" />
            </span>
          )}
        </Controls.Group>

        {/* Barra inferior: progreso y botonera flotante de cristal */}
        <Controls.Group className="pointer-events-none flex flex-col items-center gap-1 bg-gradient-to-t from-black/60 via-black/20 to-transparent px-3 pb-3 pt-14 sm:pb-5">
          {!live && (
            <div className="pointer-events-auto w-[min(100%,56rem)]">
              <ProgressBar />
            </div>
          )}
          <LiquidGlass
            className="pointer-events-auto w-[min(100%,56rem)]"
            padding="2px 8px"
            cornerRadius={999}
            displacementScale={40}
          >
            <div className="flex w-full items-center">
              <div className="[@media(pointer:coarse)]:hidden">
                <PlayPauseButton />
              </div>
              {!live && (
                <>
                  <div className="hidden sm:block [@media(pointer:coarse)]:hidden">
                    <SkipButton seconds={-10} />
                  </div>
                  <div className="hidden sm:block [@media(pointer:coarse)]:hidden">
                    <SkipButton seconds={10} />
                  </div>
                </>
              )}
              <VolumeControls />
              {live ? <LiveBadge /> : <Clock />}
              <div className="ml-auto flex items-center">
                <CaptionsButton />
                <SettingsMenu />
                <PipButton />
                <FullscreenButton />
              </div>
            </div>
          </LiquidGlass>
        </Controls.Group>
      </Controls.Root>
    </MediaPlayer>
  );
};

export default VideoPlayer;
