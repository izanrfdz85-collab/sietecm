import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Play, Film } from "lucide-react";
import { useVideos, formatDuration, visibleVideos, isVideoExpired, type Video } from "@/hooks/useVideos";
import { Button } from "@/components/ui/button";
import { EmptyState, MediaSkeleton, Reveal, SectionHeading } from "@/components/StateBlocks";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const ALaCartaSection = () => {
  const { videos, loading } = useVideos();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();

  const publicVideos = useMemo(() => visibleVideos(videos), [videos]);
  const preview = publicVideos.slice(0, 4);
  const open = (video: Video) => navigate(`/a-la-carta?v=${video.id}`);


  return (
    <section id="alacarta" className="section-pad">
      <div className="shell">
        <SectionHeading
          eyebrow="Vídeo bajo demanda"
          title="A LA CARTA"
          action={
            <Button variant="ghost" onClick={() => navigate("/a-la-carta")}>
              Ver todo <ArrowRight />
            </Button>
          }
        />

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <MediaSkeleton key={i} />
            ))}
          </div>
        ) : preview.length === 0 ? (
          <EmptyState
            icon={Film}
            title="Sin vídeos por ahora"
            description={settings.appearance.emptyVideos}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {preview.map((video, i) => (
              <Reveal key={video.id} delay={i * 60}>
                <button onClick={() => open(video)} className="group w-full text-left">
                  <div className="media-frame media-scrim aspect-video">
                    {video.thumbnail ? (
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <video
                        src={`${video.url}#t=1`}
                        preload="metadata"
                        muted
                        className="h-full w-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 z-10 flex items-center justify-center opacity-0 transition-opacity duration-200 ease-brand group-hover:opacity-100">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-brand text-primary-foreground shadow-glow">
                        <Play size={22} className="ml-0.5 fill-current" />
                      </span>
                    </div>
                    {isVideoExpired(video) ? (
                      <span className="badge-cat absolute left-3 top-3 z-10 bg-destructive/90 text-white">
                        Caducado
                      </span>
                    ) : (
                      video.category && (
                        <span className="badge-cat absolute left-3 top-3 z-10">{video.category}</span>
                      )
                    )}

                    {formatDuration(video.durationSeconds) && (
                      <span className="absolute bottom-3 right-3 z-10 rounded-md bg-surface-deep/85 px-1.5 py-0.5 text-meta font-museo">
                        {formatDuration(video.durationSeconds)}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 line-clamp-2 text-h4 transition-colors duration-200 ease-brand group-hover:text-primary">
                    {video.title}
                  </h3>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ALaCartaSection;
