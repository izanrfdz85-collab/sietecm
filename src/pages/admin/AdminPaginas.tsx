import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSiteSettings, useSaveSetting, type PagesSettings, type PageContent } from "@/hooks/useSiteSettings";
import { AdminPage, Panel, Field } from "./AdminUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type PageKey = keyof PagesSettings;

const PAGE_META: { key: PageKey; label: string; path: string; form: boolean }[] = [
  { key: "sobreNosotros", label: "Sobre nosotros", path: "/sobre-nosotros", form: false },
  { key: "trabaja", label: "Trabaja con nosotros", path: "/trabaja-con-nosotros", form: true },
  { key: "publicidad", label: "Publicidad", path: "/publicidad", form: true },
  { key: "contacto", label: "Contacto", path: "/contacto", form: true },
  { key: "avisoLegal", label: "Aviso legal", path: "/aviso-legal", form: false },
  { key: "privacidad", label: "Privacidad", path: "/privacidad", form: false },
  { key: "cookies", label: "Cookies", path: "/cookies", form: false },
];

const AdminPaginas = () => {
  const { settings, loading } = useSiteSettings();
  const save = useSaveSetting();
  const [pages, setPages] = useState<PagesSettings | null>(null);
  const [selected, setSelected] = useState<PageKey>("sobreNosotros");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!loading && !pages) setPages(settings.pages);
  }, [loading, settings.pages, pages]);

  if (!pages) {
    return (
      <AdminPage title="Páginas">
        <p className="text-small text-muted-foreground">Cargando…</p>
      </AdminPage>
    );
  }

  const meta = PAGE_META.find((p) => p.key === selected)!;
  const current = pages[selected];

  const update = (patch: Partial<PageContent>) => {
    setPages({ ...pages, [selected]: { ...current, ...patch } });
    setDirty(true);
  };

  const handleSave = async () => {
    try {
      await save.mutateAsync({ key: "pages", value: pages });
      toast.success("Páginas guardadas");
      setDirty(false);
    } catch {
      toast.error("No se pudieron guardar los cambios");
    }
  };

  return (
    <AdminPage
      title="Páginas"
      description="Edita los textos de las páginas del sitio: sobre nosotros, trabaja con nosotros, publicidad, contacto y legales."
      actions={
        <Button onClick={handleSave} disabled={save.isPending || !dirty}>
          {save.isPending ? "Guardando..." : dirty ? "Guardar cambios" : "Sin cambios"}
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
        <Panel title="Páginas">
          <div className="space-y-2">
            {PAGE_META.map((p) => (
              <button
                key={p.key}
                onClick={() => setSelected(p.key)}
                className={cn(
                  "w-full rounded-lg border p-2.5 text-left transition-colors duration-200 ease-brand",
                  selected === p.key ? "border-primary bg-primary/10" : "border-border hover:border-primary/40",
                )}
              >
                <p className="text-small font-medium">{p.label}</p>
                <p className="text-meta text-muted-foreground">{p.path}</p>
              </button>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title={meta.label} description={`Contenido público de ${meta.path}`}>
            <Field label="Título">
              <Input value={current.title} onChange={(e) => update({ title: e.target.value })} />
            </Field>
            <Field label="Entradilla" hint="Texto destacado justo debajo del título.">
              <Textarea rows={3} value={current.intro} onChange={(e) => update({ intro: e.target.value })} />
            </Field>
            <Field label="Texto" hint="Separa los párrafos con un salto de línea.">
              <Textarea rows={10} value={current.body} onChange={(e) => update({ body: e.target.value })} />
            </Field>
          </Panel>

          {meta.form && (
            <Panel title="Formulario" description="Textos del botón y del mensaje de confirmación.">
              <Field label="Texto del botón">
                <Input value={current.buttonLabel} onChange={(e) => update({ buttonLabel: e.target.value })} />
              </Field>
              <Field label="Título de confirmación">
                <Input value={current.successTitle} onChange={(e) => update({ successTitle: e.target.value })} />
              </Field>
              <Field label="Mensaje de confirmación">
                <Textarea rows={3} value={current.successText} onChange={(e) => update({ successText: e.target.value })} />
              </Field>
            </Panel>
          )}
        </div>
      </div>
    </AdminPage>
  );
};

export default AdminPaginas;
