import { useState } from "react";
import { Play } from "lucide-react";

const videos = [
  { id: "bSED53ArgGg", title: "CuencasMedia - Último directo" },
  { id: "_Es-ye4ITb0", title: "CuencasMedia - Programa reciente" },
  { id: "77gAr8u5itk", title: "CuencasMedia - Entrevista" },
  { id: "QH4JBr4MwQE", title: "CuencasMedia - Reportaje" },
  { id: "Oz9I4TzulHE", title: "CuencasMedia - Especial" },
  { id: "67bDv9nVxXk", title: "CuencasMedia - Contenido destacado" },
];

const VideoCard = ({ id, title }: { id: string; title: string }) => {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="rounded-lg overflow-hidden bg-background border border-border group">
      {playing ? (
        <div className="aspect-video">
          <iframe
            src={`https://www.youtube.com/embed/${id}?autoplay=1`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      ) : (
        <button
          onClick={() => setPlaying(true)}
          className="relative w-full aspect-video cursor-pointer"
        >
          <img
            src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/40 transition-colors">
            <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center group-hover:bg-primary transition-colors">
              <Play className="w-7 h-7 text-primary-foreground ml-1" />
            </div>
          </div>
        </button>
      )}
      <div className="p-3">
        <p className="text-sm font-medium text-foreground line-clamp-2">{title}</p>
      </div>
    </div>
  );
};

const ALaCartaSection = () => {
  return (
    <section id="alacarta" className="py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-4xl md:text-5xl font-display">A LA CARTA</h2>
          <a
            href="https://youtube.com/@cuencasmedia"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-primary hover:underline"
          >
            Ver más en YouTube →
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (
            <VideoCard key={video.id} id={video.id} title={video.title} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ALaCartaSection;
