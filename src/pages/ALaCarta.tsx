import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CalendarOff,
  Check,
  ChevronLeft,
  FileQuestion,
  Film,
  Link2,
  Search,
  X,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VideoPlayer from "@/components/VideoPlayer";
import { EmptyState, ErrorState, MediaSkeleton } from "@/components/StateBlocks";
import { Button } from "@/components/ui/button";
import HeroBanner from "@/components/streaming/HeroBanner";
import ContentRow from "@/components/streaming/ContentRow";
import VideoCard, { EXPIRING_SOON_DAYS } from "@/components/streaming/VideoCard";
import Thumb from "@/components/streaming/Thumb";
import LiquidGlass from "@/components/liquid-glass/LiquidGlass";
import { trackContentView } from "@/lib/analytics";
import { readAllProgress } from "@/lib/watchProgress";
import { cn } from "@/lib/utils";
import {
  daysUntilExpiry,
  expiredMessageOf,
  formatDate,
  formatDuration,
  isVideoExpired,
  useVideos,
  visibleVideos,
  type Video,
} from "@/hooks/useVideos";

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/* -------------------------------------------------------------------------- */
/* Vista de reproducción                                                       */
/* -------------------------------------------------------------------------- */
const WatchView = ({
  video,
  related,
  onOpen,
  onBack,
}: {
  video: Video;
  related: Video[];
  onOpen: (v: Video) => void;
  onBack: () => void;
}) => {
  const [copied, setCopied] = useState(false);
  const duration = formatDuration(video.durationSeconds);
  const left = daysUntilExpiry(video);
  const expiringSoon = left !== null && left >= 0 && left <= EXPIRING_SOON_DAYS;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: video.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* el usuario canceló el diálogo de compartir */
    }
  };

  return (
    <main className="relative pb-16 pt-20 md:pt-24">
      {/* Resplandor ambiental con los colores del propio vídeo */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[95vh] overflow-hidden">
        <div className="absolute inset-0 scale-125 opacity-40 blur-3xl saturate-150">
          <Thumb video={video} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/70 to-background" />
      </div>

      {/* Escenario: el reproductor ocupa todo el ancho disponible */}
      <div className="mx-auto w-full max-w-[1680px] sm:px-6 lg:px-10">
        <div className="mx-auto aspect-video max-h-[78vh] w-full overflow-hidden bg-black shadow-float ring-1 ring-white/10 sm:rounded-2xl">
          <VideoPlayer
            key={video.id}
            src={video.url}
            youtubeId={video.youtubeId}
            subtitlesUrl={video.subtitlesUrl}
            title={video.title}
            progressKey={video.id}
            nextUp={
              related[0]
                ? {
                    title: related[0].title,
                    thumbnail: related[0].thumbnail,
                    onPlay: () => onOpen(related[0]),
                  }
                : undefined
            }
            autoPlay
          />
        </div>
      </div>

      <div className="shell mt-8">
        <button
          type="button"
          onClick={onBack}
          className="mb-5 inline-flex items-center gap-1 text-small text-muted-foreground transition-colors hover:text-primary"
        >
          <ChevronLeft size={18} /> A la carta
        </button>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {video.category && <span className="badge-cat">{video.category}</span>}
              {expiringSoon && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 px-3 py-1 text-meta font-semibold text-primary">
                  {left === 0 ? "Último día disponible" : `Disponible ${left} días más`}
                </span>
              )}
            </div>
            <h1 className="text-h1 font-semibold md:text-h1-lg">{video.title}</h1>
            <p className="mt-3 text-small text-muted-foreground">
              {formatDate(video.createdAt)}
              {duration ? ` · ${duration}` : ""}
            </p>
            {video.description && (
              <p className="prose-museo mt-5 max-w-3xl whitespace-pre-line text-foreground/80">
                {video.description}
              </p>
            )}
          </div>

          <Button variant="outline" size="lg" onClick={share}>
            {copied ? <Check /> : <Link2 />}
            {copied ? "Enlace copiado" : "Compartir"}
          </Button>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-14">
          <ContentRow title="Más como esto" videos={related} onOpen={onOpen} />
        </div>
      )}
    </main>
  );
};

/* -------------------------------------------------------------------------- */
/* Página                                                                      */
/* -------------------------------------------------------------------------- */
const ALaCarta = () => {
  const { videos, loading, error, reload } = useVideos();
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedId = searchParams.get("v");
  const category = searchParams.get("cat");
  const query = searchParams.get("q") ?? "";
  const [draft, setDraft] = useState(query);

  /* Actualiza uno o varios parámetros de la URL sin perder el resto */
  const patchParams = useCallback(
    (patch: Record<string, string | null>, replace = false) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
          return next;
        },
        { replace },
      );
    },
    [setSearchParams],
  );

  /* La búsqueda se escribe en la URL con un pequeño retardo */
  useEffect(() => {
    if (draft === query) return;
    const id = setTimeout(() => patchParams({ q: draft.trim() || null }, true), 250);
    return () => clearTimeout(id);
  }, [draft, query, patchParams]);

  const selected = useMemo(
    () => (requestedId ? videos.find((v) => v.id === requestedId) ?? null : null),
    [requestedId, videos],
  );
  const resolvingDirectLink = !!requestedId && loading;
  const notFound = !!requestedId && !loading && !error && !selected;
  const expired = !!selected && isVideoExpired(selected);

  useEffect(() => {
    if (selected && !expired) trackContentView("video", selected.id, "/a-la-carta");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id, expired]);

  const publicVideos = useMemo(() => visibleVideos(videos), [videos]);

  /* Vídeos que el espectador dejó a medias (se relee al volver del reproductor) */
  const progress = useMemo(
    () => readAllProgress(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [videos, requestedId],
  );
  const progressOf = useCallback(
    (v: Video) => {
      const saved = progress[v.id];
      if (!saved || !v.durationSeconds) return 0;
      return saved.seconds / v.durationSeconds;
    },
    [progress],
  );

  const recent = useMemo(
    () =>
      [...publicVideos].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [publicVideos],
  );

  const playable = useMemo(() => recent.filter((v) => !isVideoExpired(v)), [recent]);

  const continueWatching = useMemo(
    () =>
      playable
        .filter((v) => progress[v.id])
        .sort((a, b) => progress[b.id].at - progress[a.id].at)
        .slice(0, 12),
    [playable, progress],
  );

  const heroVideos = useMemo(() => {
    const featured = playable.filter((v) => v.featured);
    return (featured.length ? featured : playable).slice(0, 5);
  }, [playable]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    publicVideos.forEach((v) => v.category && set.add(v.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
  }, [publicVideos]);

  /* Categorías de la más activa a la menos: las 3 primeras tienen fila, el resto baldosa */
  const ROWS_SHOWN = 3;
  const categoriesByActivity = useMemo(() => {
    const latest = new Map<string, number>();
    recent.forEach((v) => {
      if (!v.category) return;
      const t = new Date(v.createdAt).getTime();
      if (t > (latest.get(v.category) ?? 0)) latest.set(v.category, t);
    });
    return Array.from(latest.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([cat]) => cat);
  }, [recent]);
  const rowCategories = categoriesByActivity.slice(0, ROWS_SHOWN);
  const moreCategories = categoriesByActivity.slice(ROWS_SHOWN);

  const expiringSoon = useMemo(
    () =>
      playable
        .filter((v) => {
          const d = daysUntilExpiry(v);
          return d !== null && d <= EXPIRING_SOON_DAYS;
        })
        .sort((a, b) => (daysUntilExpiry(a) ?? 0) - (daysUntilExpiry(b) ?? 0)),
    [playable],
  );

  const filtering = !!category || !!query.trim();
  const filtered = useMemo(() => {
    if (!filtering) return [];
    const q = norm(query.trim());
    return recent.filter((v) => {
      if (category && v.category !== category) return false;
      if (!q) return true;
      return norm(`${v.title} ${v.description ?? ""} ${v.category ?? ""}`).includes(q);
    });
  }, [recent, category, query, filtering]);

  const related = useMemo(() => {
    if (!selected) return [];
    const sameCat = playable.filter((v) => v.id !== selected.id && v.category === selected.category);
    const rest = playable.filter((v) => v.id !== selected.id && v.category !== selected.category);
    return [...sameCat, ...rest].slice(0, 10);
  }, [playable, selected]);

  const openVideo = useCallback(
    (video: Video) => {
      patchParams({ v: video.id });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [patchParams],
  );
  const closeVideo = () => patchParams({ v: null });
  const clearFilters = () => {
    setDraft("");
    patchParams({ cat: null, q: null });
  };

  const backButton = (
    <button
      type="button"
      onClick={closeVideo}
      className="mb-4 inline-flex items-center gap-1 text-small text-muted-foreground transition-colors hover:text-primary"
    >
      <ChevronLeft size={18} /> A la carta
    </button>
  );

  /* ----- Contenido principal según estado ---------------------------------- */
  let content: React.ReactNode;

  if (error) {
    content = (
      <main className="shell pb-16 pt-32">
        <ErrorState onRetry={reload} />
      </main>
    );
  } else if (resolvingDirectLink) {
    content = (
      <main className="shell pb-16 pt-32">
        <div className="aspect-video w-full animate-pulse rounded-media bg-muted/60" />
        <div className="mt-6 h-7 w-2/3 animate-pulse rounded bg-muted/60" />
        <div className="mt-3 h-4 w-1/4 animate-pulse rounded bg-muted/40" />
      </main>
    );
  } else if (notFound) {
    content = (
      <main className="shell pb-16 pt-32">
        <EmptyState
          icon={FileQuestion}
          title="Vídeo no encontrado"
          description="El enlace no es válido o el vídeo ya no está disponible en A la Carta."
          action={<Button onClick={closeVideo}>Volver a A la Carta</Button>}
        />
      </main>
    );
  } else if (selected && expired) {
    content = (
      <main className="shell pb-16 pt-32">
        {backButton}
        <EmptyState
          icon={CalendarOff}
          title="Contenido no disponible"
          description={expiredMessageOf(selected)}
          action={<Button onClick={closeVideo}>Volver a A la Carta</Button>}
        />
        <h1 className="mt-6 text-h2 font-semibold">{selected.title}</h1>
      </main>
    );
  } else if (selected) {
    content = <WatchView video={selected} related={related} onOpen={openVideo} onBack={closeVideo} />;
  } else if (loading) {
    content = (
      <main className="pb-16">
        <div className="min-h-[460px] animate-pulse bg-muted/40 md:min-h-[72vh]" />
        <div className="shell mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <MediaSkeleton key={i} />
          ))}
        </div>
      </main>
    );
  } else if (publicVideos.length === 0) {
    content = (
      <main className="shell pb-16 pt-32">
        <h1 className="mb-6 text-h1 md:text-h1-lg">A la carta</h1>
        <EmptyState
          icon={Film}
          title="Todavía no hay vídeos"
          description="Estamos preparando el catálogo. Vuelve en unos días."
        />
      </main>
    );
  } else {
    content = (
      <main className="pb-16">
        {!filtering && <HeroBanner videos={heroVideos} onOpen={openVideo} />}

        {/* Barra de búsqueda y categorías, fija bajo la cabecera */}
        <div
          className={cn(
            "pointer-events-none sticky top-20 z-30 flex justify-center px-3 py-3 md:top-24 md:px-6",
            filtering ? "mt-24 md:mt-28" : "",
          )}
        >
          <LiquidGlass
            className="pointer-events-auto w-full max-w-[84rem]"
            padding="8px 12px"
            cornerRadius={28}
            displacementScale={35}
          >
          <div className="flex w-full min-w-0 flex-col gap-3 md:flex-row md:items-center">
            <div className="relative w-full md:max-w-xs">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="search"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Buscar programas y vídeos"
                aria-label="Buscar en A la Carta"
                className="h-10 w-full rounded-full border border-white/15 bg-black/25 pl-9 pr-9 text-small text-foreground outline-none transition-colors placeholder:text-foreground/55 focus:border-primary/70"
              />
              {draft && (
                <button
                  type="button"
                  onClick={() => setDraft("")}
                  aria-label="Borrar búsqueda"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div
              className="flex min-w-0 gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              role="tablist"
              aria-label="Categorías"
            >
              {[null, ...categories].map((cat) => {
                const active = (cat ?? null) === (category ?? null);
                return (
                  <button
                    key={cat ?? "todos"}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => patchParams({ cat })}
                    className={cn(
                      "h-9 shrink-0 rounded-full border px-4 text-small font-medium transition-colors duration-200 ease-brand",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-white/15 bg-white/10 text-foreground/80 hover:border-white/35 hover:text-foreground",
                    )}
                  >
                    {cat ?? "Todo"}
                  </button>
                );
              })}
            </div>
          </div>
          </LiquidGlass>
        </div>

        <div className="pt-4">
          {filtering ? (
            <section className="shell" aria-live="polite">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-h4 font-semibold md:text-h2">
                  {category ?? "Resultados"}
                  <span className="ml-2 text-small font-normal text-muted-foreground">
                    {filtered.length} {filtered.length === 1 ? "vídeo" : "vídeos"}
                    {query.trim() && ` para “${query.trim()}”`}
                  </span>
                </h2>
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X /> Quitar filtros
                </Button>
              </div>
              {filtered.length === 0 ? (
                <EmptyState
                  icon={Search}
                  title="Sin resultados"
                  description="Prueba con otra palabra o elige otra categoría."
                  action={<Button onClick={clearFilters}>Ver todo el catálogo</Button>}
                />
              ) : (
                <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filtered.map((v) => (
                    <VideoCard key={v.id} video={v} onOpen={openVideo} progress={progressOf(v)} />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <>
              <ContentRow
                title="Continuar viendo"
                videos={continueWatching}
                onOpen={openVideo}
                progressOf={progressOf}
              />
              <ContentRow title="Novedades" videos={recent.slice(0, 12)} onOpen={openVideo} progressOf={progressOf} />
              <ContentRow
                title="Últimos días disponibles"
                subtitle="Contenidos que dejarán de estar en A la Carta muy pronto"
                videos={expiringSoon}
                onOpen={openVideo}
                progressOf={progressOf}
              />
              {rowCategories.map((cat) => (
                <ContentRow
                  key={cat}
                  title={cat}
                  videos={recent.filter((v) => v.category === cat)}
                  onOpen={openVideo}
                  progressOf={progressOf}
                  onSeeAll={() => {
                    patchParams({ cat });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              ))}

              {moreCategories.length > 0 && (
                <section className="shell mt-2" aria-label="Explorar por categoría">
                  <h2 className="mb-4 text-h4 font-semibold md:text-h2">Explorar por categoría</h2>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
                    {moreCategories.map((cat) => {
                      const inCat = recent.filter((v) => v.category === cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            patchParams({ cat });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="group relative aspect-video overflow-hidden rounded-xl bg-surface-deep text-left ring-1 ring-white/10 outline-none transition-all duration-300 ease-brand hover:ring-primary/60 focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <Thumb
                            video={inCat[0]}
                            className="opacity-70 transition-transform duration-500 ease-brand group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
                          <div className="absolute inset-x-0 bottom-0 p-3">
                            <p className="line-clamp-2 text-small font-semibold leading-snug text-white md:text-body">
                              {cat}
                            </p>
                            <p className="text-meta text-white/65">
                              {inCat.length} {inCat.length === 1 ? "vídeo" : "vídeos"}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      {content}
      <Footer />
    </div>
  );
};

export default ALaCarta;
