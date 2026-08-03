import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VideoPlayer from "@/components/VideoPlayer";
import { useAudios, type AudioItem } from "@/hooks/useAudios";
import { formatDate, formatDuration } from "@/hooks/useVideos";
import { EmptyState, MediaSkeleton, Reveal, SectionHeading } from "@/components/StateBlocks";
import { Button } from "@/components/ui/button";
import { AudioLines, ChevronLeft, Music, Play, Video } from "lucide-react";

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

const AudioDetail = ({ item, onBack }: { item: AudioItem; onBack: () => void }) => {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    audioRef.current?.load();
  }, [item.id]);

  return (
    <section className="shell">
      <button
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-1 text-small text-muted-foreground transition-colors hover:text-primary"
      >
        <ChevronLeft size={18} /> Volver a Audio
      </button>

      {item.mediaKind === "video" ? (
        <div className="aspect-video w-full overflow-hidden rounded-xl bg-black shadow-float">
          <VideoPlayer src={item.url} autoPlay />
        </div>
      ) : (
        <div className="surface flex flex-col gap-6 p-6 md:flex-row md:items-center">
          <div className="w-full max-w-[280px] shrink-0">
            <AudioCover item={item} className="!aspect-square" />
          </div>
          <div className="min-w-0 flex-1 space-y-4">
            <div>
              <h1 className="text-h2">{item.title}</h1>
              {item.artist && <p className="text-muted-foreground">{item.artist}</p>}
            </div>
            <audio ref={audioRef} src={item.url ?? undefined} controls autoPlay className="w-full" />
          </div>
        </div>
      )}

      {item.mediaKind === "video" && <h1 className="mt-6 text-h2">{item.title}</h1>}
      <p className="mt-3 text-small text-muted-foreground">
        {item.category ? `${item.category} · ` : ""}
        {formatDate(item.createdAt)}
      </p>
      {item.description && (
        <p className="mt-4 max-w-3xl whitespace-pre-line text-muted-foreground">{item.description}</p>
      )}
    </section>
  );
};

const Audio = () => {
  const { audios, loading } = useAudios();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = useState<AudioItem | null>(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const id = searchParams.get("a");
    if (!id) {
      setSelected(null);
      return;
    }
    const found = audios.find((a) => a.id === id);
    if (found) setSelected(found);
  }, [searchParams, audios]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    audios.forEach((a) => a.category && set.add(a.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
  }, [audios]);

  const visible = filter === "all" ? audios : audios.filter((a) => a.category === filter);

  const open = (item: AudioItem) => {
    setSelected(item);
    setSearchParams({ a: item.id });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const close = () => {
    setSelected(null);
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-28 pb-16">
        {selected ? (
          <AudioDetail item={selected} onBack={close} />
        ) : (
          <div className="shell">
            <SectionHeading eyebrow="Remasterizaciones y actuaciones" title="AUDIO" />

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
              <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                {visible.map((item, i) => (
                  <Reveal key={item.id} delay={i * 60}>
                    <AudioCard item={item} onOpen={open} />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Audio;
