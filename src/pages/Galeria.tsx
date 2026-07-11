import { useNavigate } from "react-router-dom";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAlbums, formatAlbumDate } from "@/hooks/useGallery";
import { Images, ArrowUpDown } from "lucide-react";

const Galeria = () => {
  const { albums, loading } = useAlbums();
  const navigate = useNavigate();
  const [order, setOrder] = useState<"recent" | "oldest">("recent");

  const sorted = [...albums].sort((a, b) => {
    const da = a.eventDate ?? a.createdAt;
    const db = b.eventDate ?? b.createdAt;
    return order === "recent" ? db.localeCompare(da) : da.localeCompare(db);
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-32 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <h1 className="text-4xl md:text-5xl font-display">GALERÍA</h1>
            <p className="text-muted-foreground mt-2">Álbumes de fotos de nuestros eventos</p>
          </div>
          {albums.length > 0 && (
            <button
              onClick={() => setOrder((o) => (o === "recent" ? "oldest" : "recent"))}
              className="inline-flex items-center gap-2 text-sm font-medium bg-muted border border-border rounded-full px-4 py-2 hover:text-primary transition-colors"
            >
              <ArrowUpDown size={16} />
              {order === "recent" ? "Más recientes" : "Más antiguos"}
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Images size={48} className="text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Todavía no hay álbumes disponibles.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sorted.map((album) => (
              <button
                key={album.id}
                onClick={() => navigate(`/galeria/${album.id}`)}
                className="group text-left rounded-xl overflow-hidden bg-card border border-border hover:border-primary/50 transition-colors"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  {album.coverUrl ? (
                    <img
                      src={album.coverUrl}
                      alt={album.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Images size={40} className="text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="absolute bottom-3 right-3 text-xs font-semibold bg-black/70 text-white px-2 py-1 rounded-full">
                    {album.photoCount} {album.photoCount === 1 ? "foto" : "fotos"}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-display text-xl leading-tight group-hover:text-primary transition-colors">
                    {album.title}
                  </h3>
                  {album.eventDate && (
                    <p className="text-sm text-muted-foreground mt-1">{formatAlbumDate(album.eventDate)}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Galeria;
