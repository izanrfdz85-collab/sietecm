import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Info, Play } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import { Button } from "@/components/ui/button";
import { useHeroSlides, type HeroSlide } from "@/hooks/useHeroSlides";
import { cn } from "@/lib/utils";

/** Destacado por defecto mientras no se haya creado ninguno en el panel. */
const FALLBACK: HeroSlide = {
  id: "fallback",
  badge: "Especial",
  title: "Concurso Nacional de Charangas 2026",
  subtitle: "Especial Certamen de La Sidra de Sotrondio",
  imagePath: null,
  imageUrl: heroBg,
  resolvedImage: heroBg,
  primaryLabel: null,
  primaryHref: null,
  secondaryLabel: "Más info",
  secondaryHref: "/charangas-2026",
  sortOrder: 0,
  active: true,
};

const HeroSection = () => {
  const navigate = useNavigate();
  const { slides, loading } = useHeroSlides();
  const [index, setIndex] = useState(0);

  const list = slides.length > 0 ? slides : [FALLBACK];
  const count = list.length;
  const slide = list[Math.min(index, count - 1)];

  useEffect(() => {
    if (count <= 1) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 8000);
    return () => clearInterval(id);
  }, [count]);

  const go = (href: string | null) => {
    const target = href?.trim();
    if (!target) return;
    if (/^https?:\/\//i.test(target)) {
      window.open(target, "_blank", "noopener,noreferrer");
      return;
    }
    if (target.startsWith("#")) {
      document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    navigate(target.startsWith("/") ? target : `/${target}`);
  };

  return (
    <section className="hero-modern relative flex min-h-[720px] items-center overflow-hidden pb-32 pt-36 md:min-h-[90vh] md:pb-36 md:pt-40">
      {slide.resolvedImage && (
        <img
          key={slide.id}
          src={slide.resolvedImage}
          alt={slide.title}
          width={1920}
          height={1080}
          className="absolute inset-0 h-full w-full animate-fade-in object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-surface-deep via-surface-deep/55 to-surface-deep/15" />
      <div className="absolute inset-0 bg-gradient-to-r from-surface-deep/95 via-surface-deep/50 to-transparent" />
      <div className="hero-diagonal" aria-hidden="true" />
      <div className="hero-seven" aria-hidden="true">07</div>

      <div className="shell relative z-10">
        <div className="mb-5 flex items-center gap-3">
          <span className="hero-kicker">Cuencas TV</span>
          <span className="h-px w-10 bg-primary/70" aria-hidden="true" />
          <span className="label-museo text-foreground/70">Canal 07</span>
        </div>

        <div
          key={slide.id}
          className="hero-panel glass max-w-3xl animate-fade-in-up p-6 md:p-10"
        >
          {slide.badge && (
            <span className="badge-cat badge-cat-brand mb-5">{slide.badge}</span>
          )}
          <h1 className="max-w-3xl text-h1 md:text-h1-lg">{slide.title}</h1>
          {slide.subtitle && (
            <p className="mt-5 max-w-2xl text-body font-medium text-foreground/75 md:text-body-lg">
              {slide.subtitle}
            </p>
          )}

          {(slide.primaryLabel || slide.secondaryLabel) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {slide.primaryLabel && (
                <Button size="lg" onClick={() => go(slide.primaryHref)}>
                  <Play className="fill-current" /> {slide.primaryLabel}
                </Button>
              )}
              {slide.secondaryLabel && (
                <Button size="lg" variant="outline" onClick={() => go(slide.secondaryHref)}>
                  <Info /> {slide.secondaryLabel}
                </Button>
              )}
            </div>
          )}

          {!slide.primaryLabel && !slide.secondaryLabel && !loading && (
            <div className="mt-8">
              <Button size="lg" variant="outline" onClick={() => navigate("/a-la-carta")}>
                Ver contenido <ArrowRight />
              </Button>
            </div>
          )}
        </div>

        {count > 1 && (
          <div className="mt-8 flex gap-2">
            {list.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setIndex(i)}
                aria-label={`Ir al destacado ${i + 1}: ${s.title}`}
                className={cn(
                  "h-2 rounded-full transition-all duration-300 ease-brand",
                  i === index
                    ? "w-12 bg-gradient-brand shadow-glow"
                    : "w-5 bg-foreground/30 hover:bg-foreground/60",
                )}
              />
            ))}
          </div>
        )}
      </div>

      <div className="brand-ticker" aria-hidden="true">
        <div className="brand-ticker-track">
          {[0, 1].map((copy) => (
            <span key={copy}>
              En Directo <b>✦</b> A La Carta <b>✦</b> Audio <b>✦</b> Noticias <b>✦</b> Galería <b>✦</b> CuencasTV 07 <b>✦</b>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
