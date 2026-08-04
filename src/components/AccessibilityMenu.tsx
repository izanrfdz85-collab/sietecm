import { useEffect, useState } from "react";
import { Accessibility, RotateCcw } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

export interface A11yPrefs {
  fontScale: number;
  contrast: boolean;
  reduceMotion: boolean;
  dyslexia: boolean;
  underlineLinks: boolean;
  bigCursor: boolean;
  spacing: boolean;
  hideImages: boolean;
}

const DEFAULTS: A11yPrefs = {
  fontScale: 100,
  contrast: false,
  reduceMotion: false,
  dyslexia: false,
  underlineLinks: false,
  bigCursor: false,
  spacing: false,
  hideImages: false,
};

const STORAGE_KEY = "cuencastv-a11y";

export const readA11yPrefs = (): A11yPrefs => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<A11yPrefs>) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
};

export const applyA11yPrefs = (p: A11yPrefs) => {
  const root = document.documentElement;
  root.style.setProperty("--a11y-font-scale", String(p.fontScale / 100));
  const flag = (name: string, on: boolean) => {
    if (on) root.setAttribute(name, "true");
    else root.removeAttribute(name);
  };
  flag("data-a11y-contrast", p.contrast);
  flag("data-a11y-reduce-motion", p.reduceMotion);
  flag("data-a11y-dyslexia", p.dyslexia);
  flag("data-a11y-underline", p.underlineLinks);
  flag("data-a11y-cursor", p.bigCursor);
  flag("data-a11y-spacing", p.spacing);
  flag("data-a11y-no-images", p.hideImages);
};

const Row = ({
  label,
  hint,
  checked,
  onChange,
  id,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  id: string;
}) => (
  <div className="flex items-start justify-between gap-4 py-2.5">
    <label htmlFor={id} className="min-w-0 cursor-pointer">
      <span className="block text-small font-museo font-bold text-foreground">{label}</span>
      {hint && <span className="block text-meta text-muted-foreground">{hint}</span>}
    </label>
    <Switch id={id} checked={checked} onCheckedChange={onChange} aria-label={label} />
  </div>
);

const AccessibilityMenu = ({ className }: { className?: string }) => {
  const [prefs, setPrefs] = useState<A11yPrefs>(DEFAULTS);

  useEffect(() => {
    const stored = readA11yPrefs();
    setPrefs(stored);
    applyA11yPrefs(stored);
  }, []);

  const update = (patch: Partial<A11yPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    applyA11yPrefs(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* almacenamiento no disponible */
    }
  };

  const reset = () => {
    setPrefs(DEFAULTS);
    applyA11yPrefs(DEFAULTS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignorar */
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          aria-label="Opciones de accesibilidad"
          className={`flex h-11 w-11 items-center justify-center rounded-full border border-[var(--glass-border)] bg-foreground/5 text-foreground transition-colors duration-200 hover:bg-primary/15 hover:text-primary ${className ?? ""}`}
        >
          <Accessibility size={20} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="glass glass-strong w-[20rem] border-[var(--glass-border)] p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-h4">Accesibilidad</h2>
          <Button variant="ghost" size="sm" onClick={reset} aria-label="Restablecer accesibilidad">
            <RotateCcw size={14} /> Reiniciar
          </Button>
        </div>

        <div className="mt-4 space-y-1 divide-y divide-border/60">
          <div className="py-2.5">
            <div className="flex items-center justify-between">
              <span className="text-small font-museo font-bold">Tamaño del texto</span>
              <span className="text-meta text-muted-foreground">{prefs.fontScale}%</span>
            </div>
            <Slider
              className="mt-3"
              value={[prefs.fontScale]}
              min={90}
              max={160}
              step={10}
              onValueChange={([v]) => update({ fontScale: v })}
              aria-label="Tamaño del texto"
            />
          </div>

          <Row
            id="a11y-contrast"
            label="Alto contraste"
            hint="Más contraste entre texto y fondo."
            checked={prefs.contrast}
            onChange={(v) => update({ contrast: v })}
          />
          <Row
            id="a11y-motion"
            label="Reducir animaciones"
            hint="Elimina transiciones y movimiento."
            checked={prefs.reduceMotion}
            onChange={(v) => update({ reduceMotion: v })}
          />
          <Row
            id="a11y-dyslexia"
            label="Texto legible"
            hint="Tipografía sencilla para dislexia."
            checked={prefs.dyslexia}
            onChange={(v) => update({ dyslexia: v })}
          />
          <Row
            id="a11y-spacing"
            label="Más espaciado"
            hint="Aumenta el interlineado y el espacio entre letras."
            checked={prefs.spacing}
            onChange={(v) => update({ spacing: v })}
          />
          <Row
            id="a11y-underline"
            label="Subrayar enlaces"
            checked={prefs.underlineLinks}
            onChange={(v) => update({ underlineLinks: v })}
          />
          <Row
            id="a11y-cursor"
            label="Cursor grande"
            checked={prefs.bigCursor}
            onChange={(v) => update({ bigCursor: v })}
          />
          <Row
            id="a11y-images"
            label="Ocultar imágenes"
            hint="Reduce distracciones visuales."
            checked={prefs.hideImages}
            onChange={(v) => update({ hideImages: v })}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default AccessibilityMenu;
