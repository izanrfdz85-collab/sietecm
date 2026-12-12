import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Film } from "lucide-react";
import { useVideos, visibleVideos, type Video } from "@/hooks/useVideos";
import VideoCard from "@/components/streaming/VideoCard";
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
          <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {preview.map((video, i) => (
              <Reveal key={video.id} delay={i * 60}>
                <VideoCard video={video} onOpen={open} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ALaCartaSection;
