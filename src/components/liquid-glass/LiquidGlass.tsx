/**
 * Efecto "Liquid Glass" para LaSiete.
 *
 * Adaptado de liquid-glass-react (https://github.com/rdev/liquid-glass-react)
 * Copyright 2025 Max Rovensky — Licencia MIT:
 * https://github.com/rdev/liquid-glass-react/blob/master/LICENSE
 *
 * Cambios respecto al original: se incluye en el proyecto (el paquete exige React 19),
 * se coloca en el flujo normal de la página en lugar de posicionarse con top/left 50%,
 * se elimina la elasticidad que movía el elemento hacia el cursor (incómoda en una barra
 * de controles), el contenido hereda la tipografía de la web y la refracción solo se
 * activa en navegadores que la soportan (Chromium de escritorio) y en formas casi cuadradas.
 * En el resto se muestra el mismo cristal esmerilado, sin distorsión.
 */
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { displacementMap } from "./displacementMap";

/** La refracción (filtro SVG sobre backdrop-filter) solo funciona en Chromium de escritorio. */
export const supportsRefraction = (): boolean => {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const chromium = /Chrome\/|Chromium\/|Edg\//.test(ua) && !/Firefox\/|Mobi|Android/.test(ua);
  if (!chromium) return false;
  if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return false;
  /* Equipos muy modestos: se prefiere el cristal sencillo */
  const cores = navigator.hardwareConcurrency;
  return cores === undefined || cores >= 4;
};

const GlassFilter = ({
  id,
  width,
  height,
  displacementScale,
  aberrationIntensity,
}: {
  id: string;
  width: number;
  height: number;
  displacementScale: number;
  aberrationIntensity: number;
}) => (
  <svg style={{ position: "absolute", width, height, pointerEvents: "none" }} aria-hidden="true">
    <defs>
      <filter id={id} x="-35%" y="-35%" width="170%" height="170%" colorInterpolationFilters="sRGB">
        <feImage
          x="0"
          y="0"
          width="100%"
          height="100%"
          result="DISPLACEMENT_MAP"
          href={displacementMap}
          preserveAspectRatio="xMidYMid slice"
        />
        <feColorMatrix
          in="DISPLACEMENT_MAP"
          type="matrix"
          values="0.3 0.3 0.3 0 0 0.3 0.3 0.3 0 0 0.3 0.3 0.3 0 0 0 0 0 1 0"
          result="EDGE_INTENSITY"
        />
        <feComponentTransfer in="EDGE_INTENSITY" result="EDGE_MASK">
          <feFuncA type="discrete" tableValues={`0 ${aberrationIntensity * 0.05} 1`} />
        </feComponentTransfer>
        <feOffset in="SourceGraphic" dx="0" dy="0" result="CENTER_ORIGINAL" />

        <feDisplacementMap in="SourceGraphic" in2="DISPLACEMENT_MAP" scale={-displacementScale} xChannelSelector="R" yChannelSelector="B" result="RED_DISPLACED" />
        <feColorMatrix in="RED_DISPLACED" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="RED_CHANNEL" />

        <feDisplacementMap in="SourceGraphic" in2="DISPLACEMENT_MAP" scale={-displacementScale * (1 + aberrationIntensity * 0.05)} xChannelSelector="R" yChannelSelector="B" result="GREEN_DISPLACED" />
        <feColorMatrix in="GREEN_DISPLACED" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="GREEN_CHANNEL" />

        <feDisplacementMap in="SourceGraphic" in2="DISPLACEMENT_MAP" scale={-displacementScale * (1 + aberrationIntensity * 0.1)} xChannelSelector="R" yChannelSelector="B" result="BLUE_DISPLACED" />
        <feColorMatrix in="BLUE_DISPLACED" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="BLUE_CHANNEL" />

        <feBlend in="GREEN_CHANNEL" in2="BLUE_CHANNEL" mode="screen" result="GB_COMBINED" />
        <feBlend in="RED_CHANNEL" in2="GB_COMBINED" mode="screen" result="RGB_COMBINED" />
        <feGaussianBlur in="RGB_COMBINED" stdDeviation={Math.max(0.1, 0.5 - aberrationIntensity * 0.1)} result="ABERRATED_BLURRED" />
        <feComposite in="ABERRATED_BLURRED" in2="EDGE_MASK" operator="in" result="EDGE_ABERRATION" />
        <feComponentTransfer in="EDGE_MASK" result="INVERTED_MASK">
          <feFuncA type="table" tableValues="1 0" />
        </feComponentTransfer>
        <feComposite in="CENTER_ORIGINAL" in2="INVERTED_MASK" operator="in" result="CENTER_CLEAN" />
        <feComposite in="EDGE_ABERRATION" in2="CENTER_CLEAN" operator="over" />
      </filter>
    </defs>
  </svg>
);

const borderLayer = (angle: number, a: number, b: number, blend: "screen" | "overlay", opacity: number): CSSProperties => ({
  position: "absolute",
  inset: 0,
  borderRadius: "inherit",
  pointerEvents: "none",
  mixBlendMode: blend,
  opacity,
  padding: "1.5px",
  WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
  WebkitMaskComposite: "xor",
  maskComposite: "exclude",
  boxShadow:
    "0 0 0 0.5px rgba(255,255,255,0.5) inset, 0 1px 3px rgba(255,255,255,0.25) inset, 0 1px 4px rgba(0,0,0,0.35)",
  background: `linear-gradient(${angle}deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${a}) 33%, rgba(255,255,255,${b}) 66%, rgba(255,255,255,0) 100%)`,
});

interface LiquidGlassProps {
  children: ReactNode;
  className?: string;
  /** Relleno interior (CSS). */
  padding?: string;
  cornerRadius?: number;
  /** Intensidad de la refracción en los bordes. */
  displacementScale?: number;
  blurAmount?: number;
  saturation?: number;
  aberrationIntensity?: number;
  /** Velo claro opcional para mejorar la legibilidad. */
  tint?: string;
  style?: CSSProperties;
}

const LiquidGlass = ({
  children,
  className,
  padding = "8px 16px",
  cornerRadius = 999,
  displacementScale = 45,
  blurAmount = 0.5,
  saturation = 170,
  aberrationIntensity = 2,
  tint = "linear-gradient(135deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.05) 55%, rgba(255,255,255,0.10) 100%)",
  style,
}: LiquidGlassProps) => {
  const rawId = useId();
  const filterId = `lg-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 300, height: 60 });
  const [refraction] = useState(supportsRefraction);

  /* El filtro necesita conocer el tamaño real del cristal */
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !refraction) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      setSize((prev) =>
        Math.abs(prev.width - rect.width) < 1 && Math.abs(prev.height - rect.height) < 1
          ? prev
          : { width: rect.width, height: rect.height },
      );
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [refraction]);

  /* El mapa de refracción solo queda bien en formas casi cuadradas; en barras anchas
     produciría un rectángulo de bordes duros, así que ahí se usa cristal esmerilado. */
  const lens = refraction && size.width / Math.max(size.height, 1) < 3.2;

  const blur = `blur(${4 + blurAmount * 32}px) saturate(${saturation}%)`;

  return (
    <div
      ref={rootRef}
      className={cn("relative inline-flex", className)}
      style={{
        borderRadius: cornerRadius,
        boxShadow: "0 12px 40px rgba(0,0,0,0.28)",
        ...style,
      }}
    >
      {lens && (
        <GlassFilter
          id={filterId}
          width={size.width}
          height={size.height}
          displacementScale={displacementScale}
          aberrationIntensity={aberrationIntensity}
        />
      )}

      {/* Capa de fondo que se deforma: se recorta aparte para que el contenido pueda desbordar (menús, etiquetas) */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ borderRadius: "inherit" }}>
        <span
          className="absolute inset-0"
          style={{
            background: tint,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1px 0 rgba(255,255,255,0.06)",
            filter: lens ? `url(#${filterId})` : undefined,
            backdropFilter: blur,
            WebkitBackdropFilter: blur,
          }}
        />
      </div>

      {/* Brillos de borde */}
      <span aria-hidden="true" style={borderLayer(135, 0.12, 0.4, "screen", 0.2)} />
      <span aria-hidden="true" style={borderLayer(135, 0.32, 0.6, "overlay", 1)} />

      <div className="relative z-10 flex min-w-0 flex-1 items-center" style={{ padding }}>
        {children}
      </div>
    </div>
  );
};

export default LiquidGlass;
