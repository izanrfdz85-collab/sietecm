import { Play } from "lucide-react";

const videos = [
  { id: "bSED53ArgGg", title: "Sardina Fest 2026 | Entierro de la Sardina Blimea" },
  { id: "_Es-ye4ITb0", title: "Tony Grox & Lucycalys se proclaman GANADORES del Benidorm Fest 2026 con T Amaré" },
  { id: "77gAr8u5itk", title: "Desde Cuencas Media, ¡Les deseamos unos Felices Reyes!" },
  { id: "QH4JBr4MwQE", title: "CAMPANADAS EN FAMILIA 2025-2026" },
  { id: "Oz9I4TzulHE", title: "Dúo Premium - La Mala Costumbre / Como Yo Te Amo" },
  { id: "67bDv9nVxXk", title: "Combo Dominicano | Mi Realidad" },
];

const VideoCard = ({ id, title }: { id: string; title: string }) => {
  return (
    <div className="rounded-lg overflow-hidden bg-background border border-border">
      <div className="aspect-video">
        <iframe
          src={`https://www.youtube.com/embed/${id}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full"
        />
      </div>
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
