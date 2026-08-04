import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MusicPlayer from "@/components/audio/MusicPlayer";
import { useAudios, type AudioItem } from "@/hooks/useAudios";
import { formatDuration } from "@/hooks/useVideos";
import { EmptyState, MediaSkeleton, Reveal, SectionHeading } from "@/components/StateBlocks";
import { Button } from "@/components/ui/button";
import { AudioLines, ListMusic, Music, Play, Shuffle, Video } from "lucide-react";
import { cn } from "@/lib/utils";

export const AudioCover = ({ item, className = "" }: { item: AudioItem; className?: string }) => (
  <div className={`media-frame media-scrim aspect-square ${className}`}>
    {item.cover ? (
      <img src={item.cover} alt={`Carátula de ${item.title}`} loading="lazy" className="h-full w-full object-cover" />
    ) : (
      <div className="flex h-full w-full items-center justify-center bg-gradient-brand/20">
        <Music size={40} className="text-primary" />
      </div>
    )}
    <div className="absolute inset-0 z-10 flex items-center justify-center opacity-0 transition-opacity duration-200 ease-brand group-hover:opacity-100">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-brand text-primary-foreground shadow-glow">
        <Play size={22} className="ml-0.5 fill-current" />
      </span>
    </div>
    <span className="badge-cat absolute left-3 top-3 z-10">
      {item.mediaKind === "video" ? <Video size={12} /> : <AudioLines size={12} />}
      {item.mediaKind === "video" ? "Vídeo" : "Audio"}
    </span>
    {formatDuration(item.durationSeconds) && (
      <span className="absolute bottom-3 right-3 z-10 rounded-md bg-surface-deep/85 px-1.5 py-0.5 text-meta font-museo">
        {formatDuration(item.durationSeconds)}
      </span>
    )}
  </div>
);

export const AudioCard = ({ item, onOpen }: { item: AudioItem; onOpen: (a: AudioItem) => void }) => (
  <button onClick={() => onOpen(item)} className="group w-full text-left">
    <AudioCover item={item} />
    <h3 className="mt-3 line-clamp-2 text-h4 transition-colors duration-200 ease-brand group-hover:text-primary">
      {item.title}
    </h3>
    {item.artist && <p className="mt-1 text-small text-muted-foreground line-clamp-1">{item.artist}</p>}
  </button>
);

/* Fila de pista estilo YouTube Music */
const TrackRow = ({
  item,
  n,
  active,
  onPlay,
}: {
  item: AudioItem;
  n: number;
  active: boolean;
  onPlay: () => void;
}) => (
  <button
    onClick={onPlay}
    className={cn(
      "group flex w-full items-center gap-4 rounded-xl px-3 py-2.5 text-left transition-colors duration-200 hover:bg-foreground/8",
      active && "bg-primary/12",
    )}
  >
    <span className="w-6 shrink-0 text-center text-meta text-muted-foreground">
      <span className="group-hover:hidden">{active ? <AudioLines size={14} className="mx-auto text-primary" /> : n}</span>
      <Play size={14} className="mx-auto hidden fill-current group-hover:block" />
    </span>
    <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-background-deep">
      {item.cover ? (
        <img src={item.cover} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center bg-gradient-brand/20">
          <Music size={18} className="text-primary" />
        </span>
      )}
    </span>
    <span className="min-w-0 flex-1">
      <span className={cn("block truncate font-museo text-small font-bold", active && "text-primary")}>
        {item.title}
      </span>
      <span className="block truncate text-meta text-muted-foreground">
        {item.artist || "CuencasTV"}
        {item.category ? ` · ${item.category}` : ""}
      </span>
    </span>
    <span className="shrink-0 text-meta text-muted-foreground tabular-nums">
      {formatDuration(item.durationSeconds) || "--:--"}
    </span>
  </button>
);

const Audio = () => {
  const { audios, loading } = useAudios();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState("all");
  const [queue, setQueue] = useState<AudioItem[]>([]);
  const [index, setIndex] = useState(0);

  const categories = useMemo(() => {
    const set = new Set<string>();
    audios.forEach((a) => a.category && set.add(a.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
  }, [audios]);

  const visible = filter === "all" ? audios : audios.filter((a) => a.category === filter);
  const featured = useMemo(() => audios.filter((a) => a.featured).slice(0, 6), [audios]);
  const hero = featured[0] ?? audios[0];

  const playList = (list: AudioItem[], startIndex = 0) => {
    if (list.length === 0) return;
    setQueue(list);
    setIndex(startIndex);
    setSearchParams({ a: list[startIndex].id });
  };

  const playOne = (item: AudioItem) => {
    const list = visible.length > 0 ? visible : audios;
    playList(list, Math.max(0, list.findIndex((a) => a.id === item.id)));
  };

  /* Reproduce automáticamente el elemento indicado en la URL (?a=id) */
  useEffect(() => {
    const id = searchParams.get("a");
    if (!id || queue.length > 0 || audios.length === 0) return;
    const i = audios.findIndex((a) => a.id === id);
    if (i >= 0) {
      setQueue(audios);
      setIndex(i);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audios]);

  const current = queue[index];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className={cn("pt-28", queue.length > 0 ? "pb-40" : "pb-16")}>
        <div className="shell">
          <SectionHeading eyebrow="Remasterizaciones y actuaciones" title="AUDIO" />

          {/* Cabecera destacada estilo YouTube Music */}
          {!loading && hero && (
            <Reveal>
              <div className="surface relative mb-12 overflow-hidden p-6 md:p-8">
                {hero.cover && (
                  <img
                    src={hero.cover}
                    alt=""
                    className="absolute inset-0 h-full w-full scale-110 object-cover opacity-20 blur-2xl"
                  />
                )}
                <div className="relative flex flex-col gap-6 md:flex-row md:items-end">
                  <div className="w-40 shrink-0 md:w-56">
                    <AudioCover item={hero} className="rounded-xl shadow-float" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="label-museo text-primary">Destacado</span>
                    <h2 className="mt-2 text-h1">{hero.title}</h2>
                    <p className="mt-2 text-muted-foreground">
                      {hero.artist || "CuencasTV"}
                      {hero.category ? ` · ${hero.category}` : ""}
                    </p>
                    {hero.description && (
                      <p className="mt-3 line-clamp-2 max-w-2xl text-small text-muted-foreground">
                        {hero.description}
                      </p>
                    )}
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Button onClick={() => playOne(hero)}>
                        <Play className="fill-current" /> Reproducir
                      </Button>
                      <Button variant="outline" onClick={() => playList([...visible].sort(() => Math.random() - 0.5))}>
                        <Shuffle /> Aleatorio
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          )}

          {/* Filtros por categoría */}
          {categories.length > 0 && (
            <div className="mb-8 flex flex-wrap gap-2">
              <Button variant={filter === "all" ? "default" : "outline"} size="sm" onClick={() => setFilter("all")}>
                Todo
              </Button>
              {categories.map((c) => (
                <Button
                  key={c}
                  variant={filter === c ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter(c)}
                >
                  {c}
                </Button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <MediaSkeleton key={i} />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <EmptyState
              icon={Music}
              title="Todavía no hay audios"
              description="Pronto publicaremos remasterizaciones de actuaciones y galas."
            />
          ) : (
            <>
              {featured.length > 1 && (
                <section className="mb-12">
                  <h2 className="text-h3 mb-4">Novedades destacadas</h2>
                  <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                    {featured.map((item, i) => (
                      <Reveal key={item.id} delay={i * 60}>
                        <AudioCard item={item} onOpen={playOne} />
                      </Reveal>
                    ))}
                  </div>
                </section>
              )}

              <section>
                <div className="mb-4 flex items-center justify-between gap-4">
                  <h2 className="text-h3 flex items-center gap-2">
                    <ListMusic size={20} className="text-primary" /> Todas las pistas
                  </h2>
                  <Button variant="ghost" size="sm" onClick={() => playList(visible)}>
                    <Play className="fill-current" /> Reproducir todo
                  </Button>
                </div>
                <div className="surface divide-y divide-border/50 p-2">
                  {visible.map((item, i) => (
                    <TrackRow
                      key={item.id}
                      item={item}
                      n={i + 1}
                      active={current?.id === item.id}
                      onPlay={() => playList(visible, i)}
                    />
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </main>
      <Footer />

      {queue.length > 0 && (
        <MusicPlayer
          queue={queue}
          index={index}
          onIndexChange={(i) => {
            setIndex(i);
            setSearchParams({ a: queue[i].id });
          }}
          onClose={() => {
            setQueue([]);
            setSearchParams({});
          }}
        />
      )}
    </div>
  );
};

export default Audio;
