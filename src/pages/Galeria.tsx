import { useNavigate } from "react-router-dom";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAlbums, formatAlbumDate } from "@/hooks/useGallery";
import { Images, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, Reveal } from "@/components/StateBlocks";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const Galeria = () => {
  const { albums, loading } = useAlbums();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const [order, setOrder] = useState<"recent" | "oldest">("recent");

  const sorted = [...albums].sort((a, b) => {
    const da = a.eventDate ?? a.createdAt;
    const db = b.eventDate ?? b.createdAt;
    return order === "recent" ? db.localeCompare(da) : da.localeCompare(db);
  });

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="shell pb-24 pt-40">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="label-museo block text-primary">Fotografía</span>
            <h1 className="text-h1 md:text-h1-lg">Galería</h1>
            <p className="text-small text-muted-foreground">
              Álbumes de fotos de nuestros eventos
            </p>
          </div>
          {albums.length > 0 && (
            <Button
              variant="outline"
              onClick={() => setOrder((o) => (o === "recent" ? "oldest" : "recent"))}
            >
              <ArrowUpDown />
              {order === "recent" ? "Más recientes" : "Más antiguos"}
            </Button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] animate-pulse rounded-media bg-muted/60" />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <EmptyState
            icon={Images}
            title="Sin álbumes todavía"
            description={settings.appearance.emptyAlbums}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((album, i) => (
              <Reveal key={album.id} delay={i * 50}>
                <button
                  onClick={() => navigate(`/galeria/${album.id}`)}
                  className="group w-full text-left"
                >
                  <div className="media-frame media-scrim aspect-[4/3]">
                    {album.coverUrl ? (
                      <img
                        src={album.coverUrl}
                        alt={album.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Images size={40} className="text-muted-foreground" />
                      </div>
                    )}
                    <span className="badge-cat absolute right-3 top-3 z-10">
                      {album.photoCount} {album.photoCount === 1 ? "foto" : "fotos"}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 z-10 p-4">
                      <h2 className="text-h3 transition-colors duration-200 ease-brand group-hover:text-primary">
                        {album.title}
                      </h2>
                      {album.eventDate && (
                        <p className="mt-1 text-meta text-muted-foreground">
                          {formatAlbumDate(album.eventDate)}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Galeria;
