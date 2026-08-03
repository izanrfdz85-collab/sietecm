import { useNavigate } from "react-router-dom";
import { ArrowRight, Music } from "lucide-react";
import { useAudios, type AudioItem } from "@/hooks/useAudios";
import { Button } from "@/components/ui/button";
import { EmptyState, MediaSkeleton, Reveal, SectionHeading } from "@/components/StateBlocks";
import { AudioCard } from "@/pages/Audio";

const AudioSection = () => {
  const { audios, loading } = useAudios();
  const navigate = useNavigate();

  const preview = audios.slice(0, 4);
  const open = (item: AudioItem) => navigate(`/audio?a=${item.id}`);

  return (
    <section id="audio" className="section-pad">
      <div className="shell">
        <SectionHeading
          eyebrow="Remasterizaciones y actuaciones"
          title="AUDIO"
          action={
            <Button variant="ghost" onClick={() => navigate("/audio")}>
              Ver todo <ArrowRight />
            </Button>
          }
        />

        {loading ? (
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <MediaSkeleton key={i} />
            ))}
          </div>
        ) : preview.length === 0 ? (
          <EmptyState
            icon={Music}
            title="Todavía no hay audios"
            description="Pronto publicaremos remasterizaciones de actuaciones y galas."
          />
        ) : (
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {preview.map((item, i) => (
              <Reveal key={item.id} delay={i * 60}>
                <AudioCard item={item} onOpen={open} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default AudioSection;
