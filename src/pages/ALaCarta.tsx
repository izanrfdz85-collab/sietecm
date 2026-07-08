import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VideoPlayer from "@/components/VideoPlayer";
import { useVideos, formatDuration, formatDate, type Video } from "@/hooks/useVideos";
import { Play, ChevronLeft } from "lucide-react";

const PAGE_SIZE = 8;
type SortKey = "recent" | "oldest";

const VideoCard = ({ video, onOpen }: { video: Video; onOpen: (v: Video) => void }) => {
  const duration = formatDuration(video.durationSeconds);
  return (
    <button onClick={() => onOpen(video)} className="group text-left">
      <div className="relative aspect-video rounded-lg overflow-hidden bg-black border border-border transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-primary/20">
        {video.youtubeId ? (
          <img
            src={video.thumbnail ?? ""}
            alt={video.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <video
            src={`${video.url}#t=1`}
            preload="metadata"
            muted
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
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
        {video.category && (
          <span className="absolute top-2 left-2 bg-primary/90 text-primary-foreground text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded">
            {video.category}
          </span>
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

const ALaCarta = () => {
  const { videos, loading } = useVideos();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = useState<Video | null>(null);
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("recent");
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    const id = searchParams.get("v");
    if (id) {
      const found = videos.find((v) => v.id === id);
      if (found) setSelected(found);
    }
  }, [searchParams, videos]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    videos.forEach((v) => v.category && set.add(v.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
  }, [videos]);

  const filtered = useMemo(() => {
    let list = category === "all" ? videos : videos.filter((v) => v.category === category);
    list = [...list].sort((a, b) => {
      const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sort === "recent" ? -diff : diff;
    });
    return list;
  }, [videos, category, sort]);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [category, sort]);

  const openVideo = (video: Video) => {
    setSelected(video);
    setSearchParams({ v: video.id });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeVideo = () => {
    setSelected(null);
    setSearchParams({});
  };

  const shown = filtered.slice(0, visible);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-28 pb-16">
        {selected ? (
          <section className="container mx-auto px-4">
            <button
              onClick={closeVideo}
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors mb-4"
            >
              <ChevronLeft size={18} /> Volver a A la Carta
            </button>
            <div className="aspect-video w-full bg-black rounded-xl overflow-hidden shadow-2xl">
              <VideoPlayer src={selected.url} youtubeId={selected.youtubeId} autoPlay />
            </div>
            <h1 className="text-2xl md:text-3xl font-display mt-6">{selected.title}</h1>
            <p className="text-sm text-muted-foreground mt-2">
              {selected.category ? `${selected.category} · ` : ""}
              {formatDate(selected.createdAt)}
            </p>
          </section>
        ) : (
          <section className="container mx-auto px-4">
            <div className="mb-8">
              <p className="text-primary font-semibold tracking-widest text-sm mb-2">CUENCASTV PLAY</p>
              <h1 className="text-4xl md:text-6xl font-display">A LA CARTA</h1>
              <p className="text-muted-foreground mt-3 max-w-2xl">
                Todos nuestros contenidos a demanda. Elige un vídeo y disfrútalo cuando quieras.
              </p>
            </div>

            {/* Filtros y orden */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setCategory("all")}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    category === "all"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Todos
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      category === cat
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="bg-muted border border-border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary shrink-0"
              >
                <option value="recent">Más recientes</option>
                <option value="oldest">Más antiguos</option>
              </select>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <CardSkeleton key={i} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <p className="text-muted-foreground">Todavía no hay vídeos disponibles.</p>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                  {shown.map((video) => (
                    <VideoCard key={video.id} video={video} onOpen={openVideo} />
                  ))}
                </div>
                {visible < filtered.length && (
                  <div className="flex justify-center mt-10">
                    <button
                      onClick={() => setVisible((v) => v + PAGE_SIZE)}
                      className="bg-primary text-primary-foreground px-8 py-3 rounded-full font-semibold hover:bg-primary/90 transition-colors"
                    >
                      Ver más
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ALaCarta;
