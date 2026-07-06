import { useNavigate } from "react-router-dom";
import { useVideos, type Video } from "@/hooks/useVideos";
import { Play, ArrowRight } from "lucide-react";

const ALaCartaSection = () => {
  const { videos, loading } = useVideos();
  const navigate = useNavigate();

  const preview = videos.slice(0, 4);

  const open = (video: Video) => navigate(`/a-la-carta?v=${video.id}`);

  return (
    <section id="alacarta" className="py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-4xl md:text-5xl font-display">A LA CARTA</h2>
          <button
            onClick={() => navigate("/a-la-carta")}
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            Ver todo <ArrowRight size={16} />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-video bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : preview.length === 0 ? (
          <p className="text-muted-foreground">Todavía no hay vídeos disponibles.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {preview.map((video) => (
              <button key={video.id} onClick={() => open(video)} className="group text-left">
                <div className="relative aspect-video rounded-lg overflow-hidden bg-black border border-border">
                  <video
                    src={`${video.url}#t=1`}
                    preload="metadata"
                    muted
                    className="w-full h-full object-cover"
                  />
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
      </div>
    </section>
  );
};

export default ALaCartaSection;
