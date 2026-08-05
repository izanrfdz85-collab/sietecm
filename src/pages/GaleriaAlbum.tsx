import { useNavigate, useParams } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAlbum, formatAlbumDate, type GalleryImage } from "@/hooks/useGallery";
import { ArrowLeft, X, ChevronLeft, ChevronRight, Download, Images } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, Reveal } from "@/components/StateBlocks";

import { trackContentView } from "@/lib/analytics";

const GaleriaAlbum = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { album, images, loading, reload } = useAlbum(id);
  const [current, setCurrent] = useState<number | null>(null);

  useEffect(() => {
    if (album?.id) trackContentView("album", album.id, `/galeria/${album.id}`);
  }, [album?.id]);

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
    <div className="min-h-screen">
      <Navbar />
      <main className="shell pb-24 pt-40">
        <Button variant="ghost" className="mb-6" onClick={() => navigate("/galeria")}>
          <ArrowLeft /> Volver a Galería
        </Button>

        {loading ? (
          <div className="columns-2 gap-4 [&>*]:mb-4 md:columns-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="aspect-square animate-pulse rounded-media bg-muted/60" />
            ))}
          </div>
        ) : !album ? (
          <ErrorState
            title="Álbum no encontrado"
            description="Puede que el álbum se haya eliminado o que el enlace no sea correcto."
            onRetry={reload}
          />
        ) : (
          <>
            <header className="mb-10 space-y-2">
              <span className="label-museo block text-primary">Álbum</span>
              <h1 className="text-h1 md:text-h1-lg">{album.title}</h1>
              <div className="flex flex-wrap items-center gap-3 text-small text-muted-foreground">
                {album.eventDate && <span>{formatAlbumDate(album.eventDate)}</span>}
                <span aria-hidden>·</span>
                <span>
                  {images.length} {images.length === 1 ? "foto" : "fotos"}
                </span>
              </div>
              {album.description && (
                <p className="prose-museo pt-2 text-small text-muted-foreground">
                  {album.description}
                </p>
              )}
            </header>

            {images.length === 0 ? (
              <EmptyState
                icon={Images}
                title="Álbum vacío"
                description="Este álbum todavía no tiene fotos. Vuelve pronto."
              />
            ) : (
              <div className="columns-2 gap-4 [&>*]:mb-4 md:columns-3 lg:columns-4">
                {images.map((img, idx) => (
                  <Reveal key={img.id} delay={Math.min(idx, 8) * 40}>
                    <button
                      onClick={() => setCurrent(idx)}
                      className="group block w-full break-inside-avoid"
                      aria-label={`Abrir foto ${idx + 1}`}
                    >
                      <div className="media-frame">
                        {img.url && (
                          <img
                            src={img.url}
                            alt={album.title}
                            loading="lazy"
                            className="h-auto w-full"
                          />
                        )}
                      </div>
                    </button>
                  </Reveal>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {current !== null && images[current] && (
        <div className="fixed inset-0 z-[100] flex animate-fade-in items-center justify-center bg-surface-deep/95">
          <div className="glass absolute left-4 top-4 z-10 rounded-full px-3 py-1.5 text-meta font-museo">
            {current + 1} / {images.length}
          </div>
          <div className="absolute right-4 top-4 z-10 flex gap-2">
            <Button variant="glass" size="icon" onClick={() => download(images[current]!)} aria-label="Descargar">
              <Download />
            </Button>
            <Button variant="glass" size="icon" onClick={close} aria-label="Cerrar">
              <X />
            </Button>
          </div>

          {images.length > 1 && (
            <>
              <Button
                variant="glass"
                size="icon"
                onClick={prev}
                aria-label="Anterior"
                className="absolute left-2 z-10 h-12 w-12 rounded-full md:left-6"
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="glass"
                size="icon"
                onClick={next}
                aria-label="Siguiente"
                className="absolute right-2 z-10 h-12 w-12 rounded-full md:right-6"
              >
                <ChevronRight />
              </Button>
            </>
          )}

          <img
            src={images[current]!.url ?? ""}
            alt={album?.title ?? ""}
            className="max-h-[88vh] max-w-[92vw] animate-fade-in select-none rounded-media object-contain"
          />
        </div>
      )}

      <Footer />
    </div>
  );
};

export default GaleriaAlbum;
