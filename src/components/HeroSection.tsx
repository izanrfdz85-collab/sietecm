import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Info, Play } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import { Button } from "@/components/ui/button";
import { useHeroSlides, type HeroSlide } from "@/hooks/useHeroSlides";
import { cn } from "@/lib/utils";
import { useSiteSettings } from "@/hooks/useSiteSettings";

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
  const { settings } = useSiteSettings();
  const isLive = settings.live.isLive;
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
    <section className="relative flex min-h-[680px] items-end overflow-hidden border-b border-border pb-16 pt-36 md:min-h-[82vh] md:pb-20">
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
      <div className="absolute inset-0 bg-surface-deep/35 md:bg-surface-deep/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-surface-deep via-surface-deep/45 to-surface-deep/10" />
      <div className="absolute inset-0 bg-gradient-to-r from-surface-deep/90 via-surface-deep/45 to-surface-deep/10" />

      <div className="shell relative z-10">
        <div
          key={slide.id}
          className="max-w-2xl animate-fade-in-up"
        >
          <div className="mb-5 flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            <span className="label-museo text-foreground/75">LaSiete · Canal 07</span>
          </div>

          {isLive && (
            <button
              type="button"
              onClick={() => document.getElementById("envivo")?.scrollIntoView({ behavior: "smooth" })}
              className="badge-live mb-5 cursor-pointer transition-colors hover:bg-destructive/25"
            >
              <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-destructive" />
              En directo ahora · Ver
            </button>
          )}
          {slide.badge && (
            <span className="label-museo mb-3 block text-primary">{slide.badge}</span>
          )}
          <h1 className="text-h1 md:text-h1-lg">{slide.title}</h1>
          {slide.subtitle && (
            <p className="mt-5 max-w-xl text-body text-foreground/70 md:text-body-lg">
              {slide.subtitle}
            </p>
          )}

          {(slide.primaryLabel || slide.secondaryLabel) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {slide.primaryLabel && (
                <Button size="lg" onClick={() => go(slide.primaryHref)}>
                  <Play /> {slide.primaryLabel}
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
          <div className="mt-9 flex gap-2">
            {list.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setIndex(i)}
                aria-label={`Ir al destacado ${i + 1}: ${s.title}`}
                className={cn(
                  "h-0.5 rounded-full transition-all duration-300 ease-brand",
                  i === index
                    ? "w-10 bg-primary"
                    : "w-5 bg-foreground/30 hover:bg-foreground/60",
                )}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default HeroSection;
