import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import logoAsset from "@/assets/cuencastv-7-color.png.asset.json";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useSignedAsset } from "@/hooks/useSignedAsset";

const NotFound = () => {
  const location = useLocation();
  const { settings } = useSiteSettings();
  const { notFoundTitle, notFoundText, notFoundImagePath } = settings.appearance;
  const image = useSignedAsset(notFoundImagePath);

  useEffect(() => {
    console.error("404: ruta inexistente:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-20">
      {image && (
        <>
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-surface-deep/85" />
        </>
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-brand-soft opacity-40" />

      <div className="glass relative w-full max-w-lg rounded-xl p-8 text-center md:p-10">
        <img src={logoAsset.url} alt="CuencasTV" className="mx-auto h-20 w-auto" />
        <p className="brand-title mt-6 text-display text-gradient-brand">404</p>
        <h1 className="mt-2 text-h2">{notFoundTitle || "Página no encontrada"}</h1>
        <p className="prose-museo mx-auto mt-3 text-small text-muted-foreground">
          {notFoundText || "La página que buscas no existe o ha cambiado de sitio."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link to="/">
              <ArrowLeft /> Volver al inicio
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/a-la-carta">
              <Compass /> Ver A la Carta
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
