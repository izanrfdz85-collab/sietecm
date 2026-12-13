import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Video } from "@/hooks/useVideos";
import VideoCard from "./VideoCard";

interface Props {
  title: string;
  subtitle?: string;
  videos: Video[];
  onOpen: (video: Video) => void;
  /** Si se indica, muestra "Ver todo" y filtra por esa categoría. */
  onSeeAll?: () => void;
  /** Fracción vista (0–1) de cada vídeo, para la barra de progreso. */
  progressOf?: (video: Video) => number;
}

/** Carrusel horizontal con flechas que solo aparecen si hay más contenido. */
const ContentRow = ({ title, subtitle, videos, onOpen, onSeeAll, progressOf }: Props) => {
  const scroller = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    update();
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update, videos.length]);

  const scroll = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  if (videos.length === 0) return null;

  return (
    <section className="mb-8 md:mb-10" aria-label={title}>
      <div className="shell mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-h4 font-semibold md:text-h2">{title}</h2>
          {subtitle && <p className="mt-1 text-small text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {onSeeAll && (
            <button
              type="button"
              onClick={onSeeAll}
              className="text-small font-medium text-primary hover:underline"
            >
              Ver todo
            </button>
          )}
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              onClick={() => scroll(-1)}
              disabled={!canPrev}
              aria-label={`${title}: anteriores`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card transition-colors hover:border-primary/50 hover:text-primary disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              disabled={!canNext}
              aria-label={`${title}: siguientes`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card transition-colors hover:border-primary/50 hover:text-primary disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scroller}
        onScroll={update}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 py-4 md:px-8 xl:px-[max(2rem,calc((100vw-88rem)/2+2rem))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {videos.map((video) => (
          <div
            key={video.id}
            className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[31%] lg:w-[23.5%] xl:w-[19%]"
          >
            <VideoCard video={video} onOpen={onOpen} progress={progressOf?.(video) ?? 0} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default ContentRow;
