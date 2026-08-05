import { useState } from "react";
import {
  Controls,
  FullscreenButton,
  MediaPlayer,
  MediaProvider,
  MuteButton,
  PlayButton,
  Poster,
  TimeSlider,
  VolumeSlider,
  useMediaRemote,
  useMediaState,
} from "@vidstack/react";
import "@vidstack/react/player/styles/base.css";
import {
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  SlidersHorizontal,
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

const QualityMenu = () => {
  const qualities = useMediaState("qualities");
  const quality = useMediaState("quality");
  const autoQuality = useMediaState("autoQuality");
  const remote = useMediaRemote();
  const [open, setOpen] = useState(false);

  if (!qualities || qualities.length < 2) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Calidad de vídeo"
        className="flex h-9 items-center gap-1.5 rounded-full px-2.5 font-museo text-[0.75rem] font-bold uppercase tracking-wide text-white outline-none transition-colors duration-200 hover:bg-white/12 focus-visible:ring-2 focus-visible:ring-primary"
      >
        <SlidersHorizontal size={15} />
        {autoQuality || !quality ? "Auto" : `${quality.height}p`}
      </button>
      {open && (
        <div className="absolute bottom-11 right-0 z-30 min-w-[7rem] overflow-hidden rounded-xl border border-[hsl(0_0%_100%/0.14)] bg-[hsl(var(--background)/0.7)] p-1 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => {
              remote.changeQuality(-1);
              setOpen(false);
            }}
            className={cn(
              "block w-full rounded-lg px-3 py-1.5 text-left font-museo text-[0.8125rem] text-white/85 hover:bg-white/10",
              autoQuality && "text-primary",
            )}
          >
            Auto
          </button>
          {qualities.map((q, index) => (
            <button
              key={`${q.height}-${index}`}
              type="button"
              onClick={() => {
                remote.changeQuality(index);
                setOpen(false);
              }}
              className={cn(
                "block w-full rounded-lg px-3 py-1.5 text-left font-museo text-[0.8125rem] text-white/85 hover:bg-white/10",
                !autoQuality && quality?.height === q.height && "text-primary",
              )}
            >
              {q.height}p
            </button>
          ))}
        </div>
      )}
    </div>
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

const VideoPlayer = ({ src, youtubeId, poster, autoPlay, title, className }: VideoPlayerProps) => {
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
        toggleFullscreen: "f",
        seekBackward: "ArrowLeft j",
        seekForward: "ArrowRight l",
        volumeUp: "ArrowUp",
        volumeDown: "ArrowDown",
      }}
    >
      <MediaProvider>
        {poster && <Poster className="absolute inset-0 h-full w-full object-cover" src={poster} alt={title ?? ""} />}
      </MediaProvider>

      <BufferingOverlay />
      <BigPlayOverlay />

      <Controls.Root className="absolute inset-0 z-20 flex h-full w-full flex-col justify-end opacity-0 transition-opacity duration-200 ease-brand data-[visible]:opacity-100">
        <Controls.Group className="pointer-events-auto m-2 flex flex-col gap-1 rounded-2xl border border-[hsl(0_0%_100%/0.14)] bg-[hsl(var(--background)/0.55)] px-3 py-2 shadow-lg backdrop-blur-xl">
          <TimeSlider.Root className="group/time relative flex h-5 w-full items-center outline-none">
            <TimeSlider.Track className="relative h-1 w-full overflow-hidden rounded-full bg-white/22 transition-[height] duration-150 group-hover/time:h-1.5">
              <TimeSlider.Progress className="absolute h-full rounded-full bg-white/25" />
              <TimeSlider.TrackFill className="absolute h-full rounded-full bg-gradient-brand" />
            </TimeSlider.Track>
            <TimeSlider.Thumb className="absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-primary opacity-0 shadow-glow transition-opacity duration-150 group-hover/time:opacity-100" />
            <TimeSlider.Preview className="pointer-events-none flex flex-col items-center opacity-0 transition-opacity data-[visible]:opacity-100">
              <TimeSlider.Value className="rounded-md border border-[hsl(0_0%_100%/0.14)] bg-[hsl(var(--background)/0.8)] px-1.5 py-0.5 font-museo text-[0.75rem] tabular-nums text-white backdrop-blur-md" />
            </TimeSlider.Preview>
          </TimeSlider.Root>

          <div className="flex items-center gap-1">
            <PlayToggle />
            <VolumeControls />
            <ClockDisplay />
            <div className="ml-auto flex items-center gap-1">
              <QualityMenu />
              <FullscreenToggle />
            </div>
          </div>
        </Controls.Group>
      </Controls.Root>
    </MediaPlayer>
  );
};

export default VideoPlayer;
