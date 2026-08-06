import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VideoPlayer from "@/components/VideoPlayer";
import { EmptyState } from "@/components/StateBlocks";
import { Button } from "@/components/ui/button";
import { trackContentView } from "@/lib/analytics";
import {
  useVideos,
  formatDuration,
  formatDate,
  isVideoExpired,
  expiredMessageOf,
  visibleVideos,
  type Video,
} from "@/hooks/useVideos";
import { Play, ChevronLeft, ChevronRight, Info, Loader2, CalendarOff, FileQuestion } from "lucide-react";

const VideoCard = ({ video, onOpen }: { video: Video; onOpen: (v: Video) => void }) => {
  const duration = formatDuration(video.durationSeconds);
  const expired = isVideoExpired(video);
  return (
    <button onClick={() => onOpen(video)} className="group text-left w-full">
      <div className="relative aspect-video rounded-lg overflow-hidden bg-black border border-border transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-primary/20">
        {video.youtubeId ? (
          <img
            src={video.thumbnail ?? ""}
            alt={video.title}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${expired ? "opacity-40 grayscale" : ""}`}
          />
        ) : (
          <video
            src={`${video.url}#t=1`}
            preload="metadata"
            muted
            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${expired ? "opacity-40 grayscale" : ""}`}
          />
        )}
        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
            <Play size={24} className="ml-1" />
          </span>
        </div>
        {duration && (
          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-medium px-1.5 py-0.5 rounded">
            {duration}
          </span>
        )}
        {expired ? (
          <span className="absolute top-2 left-2 bg-destructive/90 text-white text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded">
            Caducado
          </span>
        ) : (
          video.category && (
            <span className="absolute top-2 left-2 bg-primary/90 text-primary-foreground text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded">
              {video.category}
            </span>
          )
        )}
      </div>
      <p className="mt-2 text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
        {video.title}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{formatDate(video.createdAt)}</p>
    </button>
  );
};

const CardSkeleton = () => (
  <div>
    <div className="aspect-video bg-muted rounded-lg animate-pulse" />
    <div className="mt-2 h-4 w-4/5 bg-muted rounded animate-pulse" />
    <div className="mt-1 h-3 w-1/3 bg-muted rounded animate-pulse" />
  </div>
);

const HeroCarousel = ({ videos, onOpen }: { videos: Video[]; onOpen: (v: Video) => void }) => {
  const [index, setIndex] = useState(0);
  const count = videos.length;

  useEffect(() => {
    if (count <= 1) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 7000);
    return () => clearInterval(id);
  }, [count]);

  if (count === 0) return null;
  const current = videos[index];
  const bg = current.thumbnail ?? (current.url ? `${current.url}#t=1` : "");

  return (
    <section className="relative h-[60vh] min-h-[420px] w-full overflow-hidden">
      {current.youtubeId ? (
        <img
          src={current.thumbnail ?? ""}
          alt={current.title}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <video src={bg} muted preload="metadata" className="absolute inset-0 w-full h-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent" />

      <div className="relative container mx-auto px-4 h-full flex flex-col justify-end pb-16 md:pb-20 max-w-3xl animate-fade-in-up" key={current.id}>
        {current.category && (
          <span className="text-primary font-bold uppercase tracking-widest text-xs md:text-sm mb-3">
            {current.category}
          </span>
        )}
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-display leading-none mb-3">
          {current.title}
        </h1>
        {current.description && (
          <p className="text-muted-foreground text-sm md:text-base mb-6 line-clamp-2 max-w-xl">
            {current.description}
          </p>
        )}
        <div className="flex gap-3">
          <button
            onClick={() => onOpen(current)}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded font-semibold hover:bg-primary/90 transition-colors"
          >
            <Play size={18} className="fill-current" /> Ver ahora
          </button>
          <button
            onClick={() => onOpen(current)}
            className="inline-flex items-center gap-2 border border-border text-foreground px-6 py-3 rounded font-semibold hover:bg-muted transition-colors"
          >
            <Info size={18} /> Info
          </button>
        </div>
      </div>

      {count > 1 && (
        <div className="absolute bottom-6 right-6 flex gap-2">
          {videos.map((v, i) => (
            <button
              key={v.id}
              onClick={() => setIndex(i)}
              aria-label={`Ir al destacado ${i + 1}`}
              className={`h-2 rounded-full transition-all ${
                i === index ? "w-6 bg-primary" : "w-2 bg-foreground/40 hover:bg-foreground/70"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
};

const ContentRow = ({
  title,
  videos,
  onOpen,
}: {
  title: string;
  videos: Video[];
  onOpen: (v: Video) => void;
}) => {
  const scroller = useRef<HTMLDivElement>(null);

  const scroll = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  if (videos.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="container mx-auto px-4 flex items-center justify-between mb-3">
        <h2 className="text-xl md:text-2xl font-display">{title}</h2>
        <div className="hidden md:flex gap-2">
          <button
            onClick={() => scroll(-1)}
            aria-label="Anterior"
            className="w-9 h-9 rounded-full bg-muted hover:bg-primary hover:text-primary-foreground transition-colors flex items-center justify-center"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => scroll(1)}
            aria-label="Siguiente"
            className="w-9 h-9 rounded-full bg-muted hover:bg-primary hover:text-primary-foreground transition-colors flex items-center justify-center"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div
        ref={scroller}
        className="flex gap-4 overflow-x-auto scroll-smooth px-4 container mx-auto snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {videos.map((video) => (
          <div
            key={video.id}
            className="snap-start shrink-0 w-[70%] sm:w-[45%] md:w-[31%] lg:w-[23%]"
          >
            <VideoCard video={video} onOpen={onOpen} />
          </div>
        ))}
      </div>
    </section>
  );
};

const ALaCarta = () => {
  const { videos, loading } = useVideos();
  const [searchParams, setSearchParams] = useSearchParams();

  /* El vídeo abierto se deriva SIEMPRE de la URL, así que en cuanto la lista
     termina de cargar (entrada directa por enlace) se resuelve solo. */
  const requestedId = searchParams.get("v");
  const selected = useMemo(
    () => (requestedId ? videos.find((v) => v.id === requestedId) ?? null : null),
    [requestedId, videos],
  );

  const resolvingDirectLink = !!requestedId && loading;
  const notFound = !!requestedId && !loading && !selected;
  const expired = !!selected && isVideoExpired(selected);

  useEffect(() => {
    if (selected && !expired) trackContentView("video", selected.id, "/a-la-carta");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id, expired]);

  /* Catálogo público: sin los caducados marcados como ocultos */
  const publicVideos = useMemo(() => visibleVideos(videos), [videos]);

  const recent = useMemo(
    () =>
      [...publicVideos].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [publicVideos],
  );

  const heroVideos = useMemo(() => {
    const playable = recent.filter((v) => !isVideoExpired(v));
    const featured = playable.filter((v) => v.featured);
    return (featured.length ? featured : playable).slice(0, 5);
  }, [recent]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    publicVideos.forEach((v) => v.category && set.add(v.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
  }, [publicVideos]);

  const openVideo = useCallback(
    (video: Video) => {
      setSearchParams({ v: video.id });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [setSearchParams],
  );

  const closeVideo = () => setSearchParams({});

  const backButton = (
    <button
      onClick={closeVideo}
      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors mb-4"
    >
      <ChevronLeft size={18} /> Volver a A la Carta
    </button>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {resolvingDirectLink ? (
        /* Entrada directa por ?v=ID mientras llega el catálogo */
        <main className="pt-28 pb-16">
          <section className="container mx-auto px-4">
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-muted animate-pulse flex items-center justify-center">
              <span className="flex items-center gap-3 text-sm text-muted-foreground">
                <Loader2 size={20} className="animate-spin text-primary" />
                Cargando vídeo...
              </span>
            </div>
            <div className="mt-6 h-7 w-2/3 bg-muted rounded animate-pulse" />
            <div className="mt-3 h-4 w-1/4 bg-muted rounded animate-pulse" />
          </section>
        </main>
      ) : notFound ? (
        <main className="pt-28 pb-16">
          <section className="container mx-auto px-4">
            <EmptyState
              icon={FileQuestion}
              title="Vídeo no encontrado"
              description="El enlace no es válido o el vídeo ya no está disponible en A la Carta."
              action={<Button onClick={closeVideo}>Volver a A la Carta</Button>}
            />
          </section>
        </main>
      ) : expired && selected ? (
        <main className="pt-28 pb-16">
          <section className="container mx-auto px-4">
            {backButton}
            <EmptyState
              icon={CalendarOff}
              title="Contenido no disponible"
              description={expiredMessageOf(selected)}
              action={<Button onClick={closeVideo}>Volver a A la Carta</Button>}
            />
            <h1 className="text-2xl md:text-3xl font-display mt-6">{selected.title}</h1>
          </section>
        </main>
      ) : selected ? (
        <main className="pt-28 pb-16">
          <section className="container mx-auto px-4">
            {backButton}
            <div className="aspect-video w-full bg-black rounded-xl overflow-hidden shadow-2xl">
              <VideoPlayer
                src={selected.url}
                youtubeId={selected.youtubeId}
                subtitlesUrl={selected.subtitlesUrl}
                autoPlay
              />
            </div>
            <h1 className="text-2xl md:text-3xl font-display mt-6">{selected.title}</h1>
            <p className="text-sm text-muted-foreground mt-2">
              {selected.category ? `${selected.category} · ` : ""}
              {formatDate(selected.createdAt)}
            </p>
            {selected.description && (
              <p className="text-muted-foreground mt-4 max-w-3xl whitespace-pre-line">
                {selected.description}
              </p>
            )}
          </section>
        </main>
      ) : loading ? (
        <main className="pt-28 pb-16 container mx-auto px-4">
          <div className="h-[40vh] bg-muted rounded-xl animate-pulse mb-10" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        </main>
      ) : publicVideos.length === 0 ? (
        <main className="pt-28 pb-16 container mx-auto px-4">
          <h1 className="text-4xl md:text-6xl font-display mb-4">A LA CARTA</h1>
          <p className="text-muted-foreground">Todavía no hay vídeos disponibles.</p>
        </main>
      ) : (
        <main className="pb-16">
          <HeroCarousel videos={heroVideos} onOpen={openVideo} />
          <div className="pt-10">
            <ContentRow title="Últimos vídeos" videos={recent} onOpen={openVideo} />
            {categories.map((cat) => (
              <ContentRow
                key={cat}
                title={cat}
                videos={recent.filter((v) => v.category === cat)}
                onOpen={openVideo}
              />
            ))}
          </div>
        </main>
      )}

      <Footer />
    </div>
  );
};

export default ALaCarta;
