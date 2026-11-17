import { useEffect, useRef, useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* Aparición suave al entrar en pantalla (respeta reduced-motion vía CSS)      */
/* -------------------------------------------------------------------------- */
export const Reveal = ({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        "transition-all duration-500 ease-brand motion-reduce:transition-none",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
        className,
      )}
    >
      {children}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Estado vacío                                                               */
/* -------------------------------------------------------------------------- */
export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "surface flex flex-col items-center justify-center gap-4 px-6 py-16 text-center",
      className,
    )}
  >
    <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-brand-soft border border-[var(--glass-border)]">
      <Icon size={28} className="text-primary" strokeWidth={1.6} />
    </span>
    <div className="space-y-1.5">
      <h3 className="text-h4">{title}</h3>
      {description && (
        <p className="mx-auto max-w-sm text-small text-muted-foreground">{description}</p>
      )}
    </div>
    {action}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Estado de error de carga                                                   */
/* -------------------------------------------------------------------------- */
export const ErrorState = ({
  title = "No hemos podido cargar el contenido",
  description = "Ha fallado la conexión con el servidor. Comprueba tu red e inténtalo de nuevo.",
  onRetry,
  className,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}) => (
  <div
    className={cn(
      "surface flex flex-col items-center justify-center gap-4 px-6 py-16 text-center",
      className,
    )}
  >
    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/12 border border-destructive/30">
      <AlertTriangle size={28} className="text-destructive" strokeWidth={1.6} />
    </span>
    <div className="space-y-1.5">
      <h3 className="text-h4">{title}</h3>
      <p className="mx-auto max-w-sm text-small text-muted-foreground">{description}</p>
    </div>
    {onRetry && (
      <Button variant="outline" onClick={onRetry}>
        <RotateCcw /> Reintentar
      </Button>
    )}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Cabecera de sección unificada                                              */
/* -------------------------------------------------------------------------- */
export const SectionHeading = ({
  eyebrow,
  title,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  action?: React.ReactNode;
  className?: string;
}) => (
  <div className={cn("section-heading mb-9 flex flex-wrap items-end justify-between gap-4", className)}>
    <div className="space-y-3">
      {eyebrow && (
        <span className="label-museo flex items-center gap-2 text-primary">
          <span aria-hidden="true" className="text-body not-italic">//</span> {eyebrow}
        </span>
      )}
      <h2 className="brand-title text-h2 md:text-h2-lg">{title}</h2>
    </div>
    {action}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Esqueletos de carga                                                        */
/* -------------------------------------------------------------------------- */
export const MediaSkeleton = ({ className }: { className?: string }) => (
  <div className={cn("space-y-2", className)}>
    <div className="aspect-video animate-pulse rounded-media bg-muted/60" />
    <div className="h-4 w-4/5 animate-pulse rounded bg-muted/60" />
    <div className="h-3 w-1/3 animate-pulse rounded bg-muted/40" />
  </div>
);
