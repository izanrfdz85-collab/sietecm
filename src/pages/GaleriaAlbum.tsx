import { useNavigate, useParams } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAlbum, formatAlbumDate, type GalleryImage } from "@/hooks/useGallery";
import { ArrowLeft, X, ChevronLeft, ChevronRight, Download, Images } from "lucide-react";

const GaleriaAlbum = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { album, images, loading } = useAlbum(id);
  const [current, setCurrent] = useState<number | null>(null);

  const close = useCallback(() => setCurrent(null), []);
  const prev = useCallback(
    () => setCurrent((c) => (c === null ? c : (c - 1 + images.length) % images.length)),
    [images.length],
  );
  const next = useCallback(
    () => setCurrent((c) => (c === null ? c : (c + 1) % images.length)),
    [images.length],
  );

  useEffect(() => {
    if (current === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, close, prev, next]);

  const download = async (img: GalleryImage) => {
    if (!img.url) return;
    try {
      const res = await fetch(img.url);
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = img.storagePath.split("/").pop() || "foto.jpg";
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      window.open(img.url, "_blank");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-32 pb-16">
        <button
          onClick={() => navigate("/galeria")}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors mb-6"
        >
          <ArrowLeft size={16} /> Volver a Galería
        </button>

        {loading ? (
          <div className="columns-2 md:columns-3 gap-4 space-y-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="aspect-square bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : !album ? (
          <p className="text-muted-foreground">Álbum no encontrado.</p>
        ) : (
          <>
            <div className="mb-8">
              <h1 className="text-4xl md:text-5xl font-display">{album.title}</h1>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-muted-foreground">
                {album.eventDate && <span>{formatAlbumDate(album.eventDate)}</span>}
                <span>·</span>
                <span>{images.length} {images.length === 1 ? "foto" : "fotos"}</span>
              </div>
              {album.description && <p className="mt-3 text-muted-foreground max-w-2xl">{album.description}</p>}
            </div>

            {images.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Images size={48} className="text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Este álbum todavía no tiene fotos.</p>
              </div>
            ) : (
              <div className="columns-2 md:columns-3 lg:columns-4 gap-4 [&>*]:mb-4">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    onClick={() => setCurrent(idx)}
                    className="block w-full break-inside-avoid rounded-lg overflow-hidden bg-muted group"
                  >
                    {img.url && (
                      <img
                        src={img.url}
                        alt={album.title}
                        loading="lazy"
                        className="w-full h-auto transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {current !== null && images[current] && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center">
          <button
            onClick={close}
            className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Cerrar"
          >
            <X size={22} />
          </button>
          <div className="absolute top-4 left-4 z-10 text-sm text-white/80 bg-black/40 px-3 py-1.5 rounded-full">
            {current + 1} / {images.length}
          </div>
          <button
            onClick={() => download(images[current]!)}
            className="absolute top-4 right-20 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Descargar"
          >
            <Download size={20} />
          </button>

          {images.length > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-2 md:left-6 z-10 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                aria-label="Anterior"
              >
                <ChevronLeft size={26} />
              </button>
              <button
                onClick={next}
                className="absolute right-2 md:right-6 z-10 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                aria-label="Siguiente"
              >
                <ChevronRight size={26} />
              </button>
            </>
          )}

          <img
            src={images[current]!.url ?? ""}
            alt={album?.title ?? ""}
            className="max-h-[88vh] max-w-[92vw] object-contain select-none"
          />
        </div>
      )}

      <Footer />
    </div>
  );
};

export default GaleriaAlbum;
