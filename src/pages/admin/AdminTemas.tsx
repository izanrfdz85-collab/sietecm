import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, Palette, RotateCcw } from "lucide-react";
import { useSiteSettings, useSaveSetting } from "@/hooks/useSiteSettings";
import { DEFAULT_THEME, THEME_PRESETS, applyTheme, type ThemeSettings } from "@/lib/theme";
import { AdminPage, Panel, Field } from "./AdminUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

const COLOR_FIELDS: { key: keyof ThemeSettings; label: string; hint: string }[] = [
  { key: "background", label: "Fondo principal", hint: "Color base de todas las páginas." },
  { key: "backgroundDeep", label: "Fondo profundo", hint: "Zonas más oscuras y degradados." },
  { key: "backgroundRaise", label: "Fondo elevado", hint: "Paneles, menús y sidebar." },
  { key: "card", label: "Tarjetas", hint: "Fondo de tarjetas y superficies." },
  { key: "foreground", label: "Texto", hint: "Color principal del texto." },
  { key: "mutedForeground", label: "Texto secundario", hint: "Descripciones y metadatos." },
  { key: "primary", label: "Color primario", hint: "Botones y enlaces destacados." },
  { key: "accent", label: "Acento", hint: "Detalles y estados activos." },
  { key: "brandNalon", label: "Degradado — inicio", hint: "Primer color del degradado de marca." },
  { key: "brandCuenca", label: "Degradado — final", hint: "Segundo color del degradado y cristal." },
  { key: "muted", label: "Superficie apagada", hint: "Fondos secundarios y chips." },
  { key: "border", label: "Bordes", hint: "Líneas y separadores." },
  { key: "destructive", label: "Error", hint: "Avisos y acciones destructivas." },
];

const ColorInput = ({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
}) => (
  <div className="flex items-center gap-3">
    <input
      type="color"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className="h-11 w-12 shrink-0 cursor-pointer rounded-lg border border-border bg-transparent"
    />
    <div className="min-w-0 flex-1">
      <span className="block text-small font-museo font-bold">{label}</span>
      <span className="block text-meta text-muted-foreground">{hint}</span>
    </div>
    <Input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={`${label} en hexadecimal`}
      className="w-28 font-mono text-small"
    />
  </div>
);

const AdminTemas = () => {
  const { settings, loading } = useSiteSettings();
  const save = useSaveSetting();
  const [theme, setTheme] = useState<ThemeSettings>(DEFAULT_THEME);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!loading) {
      setTheme(settings.theme);
      setDirty(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  /* Vista previa en vivo mientras se edita */
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  /* Al salir sin guardar, restaura el tema publicado */
  useEffect(
    () => () => {
      applyTheme(settings.theme);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const update = (patch: Partial<ThemeSettings>) => {
    setTheme((t) => ({ ...t, ...patch }));
    setDirty(true);
  };

  const handleSave = () =>
    save.mutate(
      { key: "theme", value: theme },
      {
        onSuccess: () => {
          toast.success("Tema aplicado a toda la web");
          setDirty(false);
        },
        onError: () => toast.error("No se pudo guardar el tema"),
      },
    );

  return (
    <AdminPage
      title="Temas y colores"
      description="Personaliza los colores, el radio de las esquinas y el efecto cristal de toda la web."
      actions={
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => update(DEFAULT_THEME)}>
            <RotateCcw /> Tema oficial
          </Button>
          <Button onClick={handleSave} disabled={save.isPending || !dirty}>
            {save.isPending ? "Guardando..." : dirty ? "Aplicar a la web" : "Sin cambios"}
          </Button>
        </div>
      }
    >
      <Panel title="Temas predefinidos" description="Elige un punto de partida y ajústalo a tu gusto.">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {THEME_PRESETS.map((preset) => {
            const active = theme.preset === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => update({ ...preset.values, preset: preset.id })}
                className={cn(
                  "rounded-xl border p-4 text-left transition-all duration-200",
                  active
                    ? "border-primary bg-primary/10 shadow-glow"
                    : "border-border hover:border-primary/50",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-museo text-small font-bold">{preset.name}</span>
                  {active && <Check size={16} className="text-primary" />}
                </div>
                <p className="mt-1 text-meta text-muted-foreground">{preset.description}</p>
                <div className="mt-3 flex gap-1.5">
                  {[
                    preset.values.background,
                    preset.values.card,
                    preset.values.primary,
                    preset.values.accent,
                    preset.values.foreground,
                  ].map((c) => (
                    <span
                      key={c}
                      style={{ backgroundColor: c }}
                      className="h-6 w-6 rounded-md border border-border"
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </Panel>

      <Panel title="Colores" description="Cada cambio se previsualiza al instante en el panel.">
        <div className="grid gap-5 lg:grid-cols-2">
          {COLOR_FIELDS.map((f) => (
            <ColorInput
              key={f.key}
              label={f.label}
              hint={f.hint}
              value={String(theme[f.key])}
              onChange={(v) => update({ [f.key]: v, preset: "personalizado" } as Partial<ThemeSettings>)}
            />
          ))}
        </div>
      </Panel>

      <Panel title="Formas y cristal">
        <Field label={`Redondeo de esquinas — ${theme.radius.toFixed(2)}rem`}>
          <Slider
            value={[theme.radius * 100]}
            min={0}
            max={200}
            step={5}
            onValueChange={([v]) => update({ radius: v / 100, preset: "personalizado" })}
            aria-label="Redondeo"
          />
        </Field>
        <Field label={`Desenfoque del cristal — ${theme.glassBlur}px`}>
          <Slider
            value={[theme.glassBlur]}
            min={0}
            max={48}
            step={2}
            onValueChange={([v]) => update({ glassBlur: v, preset: "personalizado" })}
            aria-label="Desenfoque"
          />
        </Field>
        <Field label={`Opacidad del cristal — ${Math.round(theme.glassOpacity * 100)}%`}>
          <Slider
            value={[theme.glassOpacity * 100]}
            min={0}
            max={60}
            step={2}
            onValueChange={([v]) => update({ glassOpacity: v / 100, preset: "personalizado" })}
            aria-label="Opacidad"
          />
        </Field>
      </Panel>

      <Panel title="Vista previa">
        <div className="surface space-y-4 p-6">
          <span className="label-museo text-primary">Sección de ejemplo</span>
          <h2 className="text-h2">Concurso Nacional de Charangas</h2>
          <p className="text-muted-foreground">
            Así se verán los textos secundarios, las tarjetas y los botones con el tema seleccionado.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button>
              <Palette /> Botón primario
            </Button>
            <Button variant="outline">Botón secundario</Button>
            <Button variant="ghost">Botón sutil</Button>
            <Button variant="destructive">Eliminar</Button>
          </div>
          <div className="glass glass-strong rounded-xl border border-[var(--glass-border)] p-4">
            <p className="text-small">Panel con efecto cristal.</p>
          </div>
        </div>
      </Panel>
    </AdminPage>
  );
};

export default AdminTemas;
