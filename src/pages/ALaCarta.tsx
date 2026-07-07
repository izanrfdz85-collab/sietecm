import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VideoPlayer from "@/components/VideoPlayer";
import { useVideos, type Video } from "@/hooks/useVideos";
import { Play, ChevronLeft } from "lucide-react";

const ALaCarta = () => {
  const { videos, loading } = useVideos();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = useState<Video | null>(null);

  useEffect(() => {
    const id = searchParams.get("v");
    if (id) {
      const found = videos.find((v) => v.id === id);
      if (found) setSelected(found);
    }
  }, [searchParams, videos]);

  const openVideo = (video: Video) => {
    setSelected(video);
    setSearchParams({ v: video.id });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeVideo = () => {
    setSelected(null);
    setSearchParams({});
  };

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
          </section>
        ) : (
          <section className="container mx-auto px-4">
            <div className="mb-10">
              <p className="text-primary font-semibold tracking-widest text-sm mb-2">CUENCASTV PLAY</p>
              <h1 className="text-4xl md:text-6xl font-display">A LA CARTA</h1>
              <p className="text-muted-foreground mt-3 max-w-2xl">
                Todos nuestros contenidos a demanda. Elige un vídeo y disfrútalo cuando quieras.
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="aspect-video bg-muted rounded-lg animate-pulse" />
                ))}
              </div>
            ) : videos.length === 0 ? (
              <p className="text-muted-foreground">Todavía no hay vídeos disponibles.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {videos.map((video) => (
                  <button
                    key={video.id}
                    onClick={() => openVideo(video)}
                    className="group text-left"
                  >
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-black border border-border">
                      {video.youtubeId ? (
                        <img
                          src={video.thumbnail ?? ""}
                          alt={video.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <video
                          src={`${video.url}#t=1`}
                          preload="metadata"
                          muted
                          className="w-full h-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                          <Play size={24} className="ml-1" />
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                      {video.title}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ALaCarta;
