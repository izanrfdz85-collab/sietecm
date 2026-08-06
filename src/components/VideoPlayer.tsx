import { useEffect, useRef, useState } from "react";
import {
  CaptionButton,
  Captions,
  Controls,
  FullscreenButton,
  MediaPlayer,
  MediaProvider,
  MuteButton,
  PlayButton,
  Poster,
  TimeSlider,
  Track,
  VolumeSlider,
  useMediaRemote,
  useMediaState,
} from "@vidstack/react";
import "@vidstack/react/player/styles/base.css";
import {
  Check,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  Settings,
  Subtitles,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoPlayerProps {
  src?: string | null;
  youtubeId?: string | null;
  poster?: string;
  autoPlay?: boolean;
  title?: string;
  className?: string;
  /** URL de una pista .vtt de subtítulos en español (opcional). */
  subtitlesUrl?: string | null;
}

/* ------------------------------------------------------------------ */
/* Piezas del reproductor CuencasTV Play                              */
/* ------------------------------------------------------------------ */

const formatTime = (value: number) => {
  if (!Number.isFinite(value) || value < 0) value = 0;
  const h = Math.floor(value / 3600);
  const m = Math.floor((value % 3600) / 60);
  const s = Math.floor(value % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
};

const ClockDisplay = () => {
  const time = useMediaState("currentTime");
  const duration = useMediaState("duration");
  return (
    <span className="font-museo text-[0.8125rem] tabular-nums text-white/85">
      {formatTime(time)} <span className="text-white/40">/</span> {formatTime(duration)}
    </span>
  );
};

const BufferingOverlay = () => {
  const waiting = useMediaState("waiting");
  const canPlay = useMediaState("canPlay");
  if (!waiting && canPlay) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[hsl(var(--background)/0.55)] backdrop-blur-md">
        <Loader2 size={26} className="animate-spin text-primary" />
      </span>
    </div>
  );
};

const PlayToggle = ({ large }: { large?: boolean }) => {
  const paused = useMediaState("paused");
  return (
    <PlayButton
      className={cn(
        "group flex items-center justify-center rounded-full text-white outline-none transition duration-200 ease-brand focus-visible:ring-2 focus-visible:ring-primary",
        large
          ? "h-20 w-20 bg-gradient-brand shadow-glow hover:scale-105"
          : "h-9 w-9 hover:bg-white/12",
      )}
      aria-label={paused ? "Reproducir" : "Pausar"}
    >
      {paused ? (
        <Play size={large ? 30 : 18} className={cn("fill-current", large && "ml-1")} />
      ) : (
        <Pause size={large ? 30 : 18} className="fill-current" />
      )}
    </PlayButton>
  );
};

const VolumeControls = () => {
  const muted = useMediaState("muted");
  const volume = useMediaState("volume");
  const Icon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  return (
    <div className="group/vol flex items-center gap-1">
      <MuteButton
        className="flex h-9 w-9 items-center justify-center rounded-full text-white outline-none transition-colors duration-200 hover:bg-white/12 focus-visible:ring-2 focus-visible:ring-primary"
        aria-label="Silenciar"
      >
        <Icon size={18} />
      </MuteButton>
      <VolumeSlider.Root className="group/slider relative hidden h-9 w-0 items-center opacity-0 transition-all duration-200 ease-brand group-hover/vol:w-20 group-hover/vol:opacity-100 focus-within:w-20 focus-within:opacity-100 sm:flex">
        <VolumeSlider.Track className="relative h-1 w-full rounded-full bg-white/25">
          <VolumeSlider.TrackFill className="absolute h-full rounded-full bg-white" />
        </VolumeSlider.Track>
        <VolumeSlider.Thumb className="absolute h-3 w-3 -translate-x-1/2 rounded-full bg-white shadow" />
      </VolumeSlider.Root>
    </div>
  );
};

/* -------------------- Barra de progreso visible -------------------- */

const ProgressBar = () => (
  <TimeSlider.Root
    className="group/time relative flex h-6 w-full touch-none select-none items-center outline-none"
    aria-label="Progreso del vídeo"
  >
    {/* Raíl siempre visible */}
    <TimeSlider.Track className="relative h-[5px] w-full overflow-hidden rounded-full bg-white/25 transition-[height] duration-150 group-hover/time:h-[7px]">
      {/* Buffer cargado */}
      <TimeSlider.Progress className="absolute h-full rounded-full bg-white/40" />
      {/* Progreso actual con degradado de marca */}
      <TimeSlider.TrackFill className="absolute h-full rounded-full bg-gradient-brand" />
    </TimeSlider.Track>
    {/* Marcador siempre visible */}
    <TimeSlider.Thumb className="absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-white bg-primary shadow-glow transition-transform duration-150 group-hover/time:scale-125" />
    {/* Tooltip de tiempo anclado sobre la barra */}
    <TimeSlider.Preview
      className="pointer-events-none flex flex-col items-center opacity-0 transition-opacity data-[visible]:opacity-100"
      offset={12}
    >
      <TimeSlider.Value className="rounded-md border border-[hsl(0_0%_100%/0.14)] bg-[hsl(var(--background)/0.85)] px-1.5 py-0.5 font-museo text-[0.75rem] tabular-nums text-white backdrop-blur-md" />
    </TimeSlider.Preview>
  </TimeSlider.Root>
);

/* ------------------------ Menú de ajustes ------------------------- */

const SPEEDS: { label: string; value: number }[] = [
  { label: "0.5x", value: 0.5 },
  { label: "0.75x", value: 0.75 },
  { label: "Normal", value: 1 },
  { label: "1.25x", value: 1.25 },
  { label: "1.5x", value: 1.5 },
  { label: "2x", value: 2 },
];

const MenuRow = ({
  active,
  children,
  onSelect,
}: {
  active: boolean;
  children: React.ReactNode;
  onSelect: () => void;
}) => (
  <button
    type="button"
    role="menuitemradio"
    aria-checked={active}
    onClick={onSelect}
    className={cn(
      "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-1.5 text-left font-museo text-[0.8125rem] text-white/85 outline-none transition-colors hover:bg-white/10 focus-visible:bg-white/10",
      active && "text-primary",
    )}
  >
    {children}
    {active && <Check size={14} />}
  </button>
);

const SettingsMenu = () => {
  const qualities = useMediaState("qualities");
  const quality = useMediaState("quality");
  const autoQuality = useMediaState("autoQuality");
  const rate = useMediaState("playbackRate");
  const remote = useMediaRemote();
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

  const hasQualities = !!qualities && qualities.length > 1;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  return (
    <div className="relative" ref={wrapper}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Ajustes"
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-9 w-9 items-center justify-center rounded-full text-white outline-none transition-colors duration-200 hover:bg-white/12 focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Settings size={18} className={cn("transition-transform duration-200", open && "rotate-45")} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute bottom-11 right-0 z-30 min-w-[10rem] overflow-hidden rounded-xl border border-[hsl(0_0%_100%/0.14)] bg-[hsl(var(--background)/0.72)] p-1 shadow-lg backdrop-blur-xl"
        >
          <p className="px-3 pb-1 pt-1.5 font-museo text-[0.6875rem] font-bold uppercase tracking-wide text-white/45">
            Velocidad
          </p>
          {SPEEDS.map((speed) => (
            <MenuRow
              key={speed.value}
              active={rate === speed.value}
              onSelect={() => {
                remote.changePlaybackRate(speed.value);
                setOpen(false);
              }}
            >
              {speed.label}
            </MenuRow>
          ))}

          {hasQualities && (
            <>
              <p className="mt-1 border-t border-white/10 px-3 pb-1 pt-2 font-museo text-[0.6875rem] font-bold uppercase tracking-wide text-white/45">
                Calidad
              </p>
              <MenuRow
                active={autoQuality}
                onSelect={() => {
                  remote.changeQuality(-1);
                  setOpen(false);
                }}
              >
                Auto
              </MenuRow>
              {qualities!.map((q, index) => (
                <MenuRow
                  key={`${q.height}-${index}`}
                  active={!autoQuality && quality?.height === q.height}
                  onSelect={() => {
                    remote.changeQuality(index);
                    setOpen(false);
                  }}
                >
                  {q.height}p
                </MenuRow>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
};

/* --------------------------- Subtítulos --------------------------- */

const CaptionsToggle = () => {
  const track = useMediaState("textTrack");
  const tracks = useMediaState("textTracks");

  // Sin pistas disponibles no mostramos el botón (evita un control roto).
  if (!tracks || tracks.length === 0) return null;

  return (
    <CaptionButton
      className={cn(
        "flex h-9 items-center gap-1.5 rounded-full px-2.5 font-museo text-[0.75rem] font-bold uppercase tracking-wide text-white outline-none transition-colors duration-200 hover:bg-white/12 focus-visible:ring-2 focus-visible:ring-primary",
        track && "text-primary",
      )}
      aria-label="Subtítulos"
    >
      <Subtitles size={15} />
      CC
    </CaptionButton>
  );
};

const FullscreenToggle = () => {
  const active = useMediaState("fullscreen");
  return (
    <FullscreenButton
      className="flex h-9 w-9 items-center justify-center rounded-full text-white outline-none transition-colors duration-200 hover:bg-white/12 focus-visible:ring-2 focus-visible:ring-primary"
      aria-label="Pantalla completa"
    >
      {active ? <Minimize size={18} /> : <Maximize size={18} />}
    </FullscreenButton>
  );
};

const BigPlayOverlay = () => {
  const canPlay = useMediaState("canPlay");
  const started = useMediaState("started");
  if (started || !canPlay) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
      <span className="pointer-events-auto">
        <PlayToggle large />
      </span>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Reproductor                                                        */
/* ------------------------------------------------------------------ */

const VideoPlayer = ({
  src,
  youtubeId,
  poster,
  autoPlay,
  title,
  className,
  subtitlesUrl,
}: VideoPlayerProps) => {
  // Lazy load del embed de YouTube: no se monta hasta que el usuario lo pide.
  const ytPoster = poster ?? (youtubeId ? `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg` : undefined);
  const [ytActive, setYtActive] = useState(!!autoPlay);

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
            alt={title ?? ""}
            loading="lazy"
            className="h-full w-full object-cover opacity-90 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-brand text-white shadow-glow transition-transform duration-200 ease-brand group-hover:scale-105">
            <Play size={30} className="ml-1 fill-current" />
          </span>
        </span>
      </button>
    );
  }

  const source = youtubeId ? `youtube/${youtubeId}` : (src ?? "");

  return (
    <MediaPlayer
      className={cn("cas-player group relative h-full w-full bg-black text-white", className)}
      src={source}
      title={title}
      autoPlay={autoPlay || (!!youtubeId && ytActive)}
      playsInline
      crossOrigin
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
        {poster && <Poster className="absolute inset-0 h-full w-full object-cover" src={poster} alt={title ?? ""} />}
        {!youtubeId && subtitlesUrl && (
          <Track src={subtitlesUrl} kind="subtitles" label="Español" language="es-ES" default={false} />
        )}
      </MediaProvider>

      <Captions className="absolute inset-0 bottom-24 z-10 select-none font-museo" />

      <BufferingOverlay />
      <BigPlayOverlay />

      <Controls.Root className="absolute inset-0 z-20 flex h-full w-full flex-col justify-end opacity-0 transition-opacity duration-200 ease-brand data-[visible]:opacity-100">
        <Controls.Group className="pointer-events-auto m-2 flex flex-col gap-1.5 rounded-2xl border border-[hsl(0_0%_100%/0.14)] bg-[hsl(var(--background)/0.55)] px-3 py-2.5 shadow-lg backdrop-blur-xl">
          <ProgressBar />

          <div className="flex items-center gap-1">
            <PlayToggle />
            <VolumeControls />
            <ClockDisplay />
            <div className="ml-auto flex items-center gap-1">
              <CaptionsToggle />
              <SettingsMenu />
              <FullscreenToggle />
            </div>
          </div>
        </Controls.Group>
      </Controls.Root>
    </MediaPlayer>
  );
};

export default VideoPlayer;
