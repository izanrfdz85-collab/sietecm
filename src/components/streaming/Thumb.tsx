import { useEffect, useRef, useState } from "react";
import { Film } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Video } from "@/hooks/useVideos";

/**
 * Miniatura de un vídeo. Las miniaturas de YouTube son una imagen normal;
 * los vídeos propios (storage) solo cargan su primer fotograma cuando la
 * tarjeta entra en pantalla, para no descargar metadatos de decenas de vídeos
 * a la vez.
 */
const Thumb = ({
  video,
  className,
  dim = false,
}: {
  video: Pick<Video, "title" | "thumbnail" | "url">;
  className?: string;
  dim?: boolean;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (video.thumbnail) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [video.thumbnail]);

  const tone = dim ? "opacity-40 grayscale" : "";

  return (
    <div ref={ref} className={cn("absolute inset-0 bg-surface-deep", className)}>
      {video.thumbnail ? (
        <img
          src={video.thumbnail}
          alt=""
          loading="lazy"
          decoding="async"
          className={cn("h-full w-full object-cover", tone)}
        />
      ) : video.url && inView ? (
        <video
          src={`${video.url}#t=1`}
          preload="metadata"
          muted
          playsInline
          aria-hidden="true"
          className={cn("h-full w-full object-cover", tone)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
          <Film size={28} strokeWidth={1.4} />
        </div>
      )}
    </div>
  );
};

export default Thumb;
