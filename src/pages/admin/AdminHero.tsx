import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAllHeroSlides, HERO_QUERY_KEY, HeroSlide } from "@/hooks/useHeroSlides";
import { useQueryClient } from "@tanstack/react-query";
import { uploadSiteAsset, signSiteAsset } from "@/lib/siteAssets";
import { AdminPage, Panel, Field, ConfirmDialog } from "./AdminUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { EmptyState } from "@/components/StateBlocks";
import { Plus, Trash2, ArrowUp, ArrowDown, Sparkles } from "lucide-react";

interface FormState {
  badge: string;
  title: string;
  subtitle: string;
  imagePath: string | null;
  imageUrl: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  active: boolean;
}

const HERO_DESTINATIONS = [
  { value: "/a-la-carta", label: "A la carta" },
  { value: "/galeria", label: "Galería" },
  { value: "/charangas-2026", label: "Charangas 2026" },
  { value: "/sobre-nosotros", label: "Sobre nosotros" },
  { value: "/publicidad", label: "Publicidad" },
  { value: "/trabaja-con-nosotros", label: "Trabaja con nosotros" },
  { value: "/contacto", label: "Contacto" },
  { value: "/#directo", label: "En Directo (portada)" },
  { value: "/#programacion", label: "Programación (portada)" },
];

const emptyForm: FormState = {

  badge: "",
  title: "",
  subtitle: "",
  imagePath: null,
  imageUrl: "",
  primaryLabel: "",
  primaryHref: "",
  secondaryLabel: "",
  secondaryHref: "",
  active: true,
};

const AdminHero = () => {
  const { slides, loading, refetch } = useAllHeroSlides();
  const qc = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [preview, setPreview] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<HeroSlide | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!selectedId && slides.length) setSelectedId(slides[0].id);
  }, [slides, selectedId]);

  useEffect(() => {
    const slide = slides.find((s) => s.id === selectedId);
    if (slide) {
      setForm({
        badge: slide.badge ?? "",
        title: slide.title,
        subtitle: slide.subtitle ?? "",
        imagePath: slide.imagePath,
        imageUrl: slide.imageUrl ?? "",
        primaryLabel: slide.primaryLabel ?? "",
        primaryHref: slide.primaryHref ?? "",
        secondaryLabel: slide.secondaryLabel ?? "",
        secondaryHref: slide.secondaryHref ?? "",
        active: slide.active,
      });
      setPreview(slide.resolvedImage);
      setDirty(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const invalidate = () => qc.invalidateQueries({ queryKey: HERO_QUERY_KEY });

  const update = (patch: Partial<FormState>) => {
    setForm((f) => ({ ...f, ...patch }));
    setDirty(true);
  };

  const handleImageFile = async (file: File) => {
    try {
      const path = await uploadSiteAsset(file, "hero");
      update({ imagePath: path, imageUrl: "" });
      const url = await signSiteAsset(path);
      setPreview(url);
    } catch {
      toast.error("No se pudo subir la imagen");
    }
  };

  const createFirst = async () => {
    setSaving(true);
    const { data, error } = await supabase
      .from("hero_slides")
      .insert({
        badge: "ESPECIAL",
        title: "CONCURSO NACIONAL DE CHARANGAS 2026",
        subtitle: "Especial Certamen de La Sidra de Sotrondio",
        secondary_label: "Más info",
        secondary_href: "/charangas-2026",
        sort_order: 0,
        active: true,
      })
      .select("id")
      .single();
    setSaving(false);
    if (error) {
      toast.error("No se pudo crear el destacado");
      return;
    }
    toast.success("Destacado creado");
    await refetch();
    invalidate();
    setSelectedId(data.id);
  };

  const addSlide = async () => {
    setSaving(true);
    const { data, error } = await supabase
      .from("hero_slides")
      .insert({
        title: "Nuevo destacado",
        sort_order: slides.length,
        active: true,
      })
      .select("id")
      .single();
    setSaving(false);
    if (error) {
      toast.error("No se pudo crear el destacado");
      return;
    }
    toast.success("Destacado añadido");
    await refetch();
    invalidate();
    setSelectedId(data.id);
  };

  const save = async () => {
    if (!selectedId) return;
    setSaving(true);
    const { error } = await supabase
      .from("hero_slides")
      .update({
        badge: form.badge || null,
        title: form.title,
        subtitle: form.subtitle || null,
        image_path: form.imagePath,
        image_url: form.imageUrl || null,
        primary_label: form.primaryLabel || null,
        primary_href: form.primaryHref || null,
        secondary_label: form.secondaryLabel || null,
        secondary_href: form.secondaryHref || null,
        active: form.active,
      })
      .eq("id", selectedId);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Cambios guardados");
    setDirty(false);
    await refetch();
    invalidate();
  };

  const toggleActive = async (slide: HeroSlide) => {
    const { error } = await supabase.from("hero_slides").update({ active: !slide.active }).eq("id", slide.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await refetch();
    invalidate();
  };

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= slides.length) return;
    const a = slides[index];
    const b = slides[target];
    await Promise.all([
      supabase.from("hero_slides").update({ sort_order: b.sortOrder }).eq("id", a.id),
      supabase.from("hero_slides").update({ sort_order: a.sortOrder }).eq("id", b.id),
    ]);
    await refetch();
    invalidate();
  };

  const doDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase.from("hero_slides").delete().eq("id", deleteTarget.id);
    setDeleting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Destacado eliminado");
    if (selectedId === deleteTarget.id) setSelectedId(null);
    setDeleteTarget(null);
    await refetch();
    invalidate();
  };

  if (loading) {
    return (
      <AdminPage title="Destacado">
        <p className="text-muted-foreground text-small">Cargando…</p>
      </AdminPage>
    );
  }

  if (slides.length === 0) {
    return (
      <AdminPage title="Destacado" description="El bloque principal de la portada.">
        <EmptyState
          icon={Sparkles}
          title="Todavía no hay destacados"
          description="Crea el primero con los valores actuales de la portada."
          action={<Button onClick={createFirst} disabled={saving}>Crear destacado</Button>}
        />
      </AdminPage>
    );
  }

  return (
    <AdminPage
      title="Destacado"
      description="Gestiona el bloque principal de la portada."
      actions={
        <Button onClick={save} disabled={saving || !dirty}>
          {saving ? "Guardando..." : dirty ? "Guardar cambios" : "Sin cambios"}
        </Button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
        <Panel title="Destacados" footer={<Button variant="outline" onClick={addSlide} className="w-full"><Plus size={16} /> Añadir</Button>}>
          <div className="space-y-2">
            {slides.map((s, i) => (
              <div
                key={s.id}
                className={`flex items-center gap-2 rounded-lg border p-2.5 cursor-pointer transition-colors duration-200 ease-brand ${
                  selectedId === s.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"
                }`}
                onClick={() => setSelectedId(s.id)}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-small font-medium truncate">{s.title}</p>
                </div>
                <Switch checked={s.active} onCheckedChange={() => toggleActive(s)} onClick={(e) => e.stopPropagation()} />
                <button onClick={(e) => { e.stopPropagation(); move(i, -1); }} className="text-muted-foreground hover:text-foreground p-1">
                  <ArrowUp size={14} />
                </button>
                <button onClick={(e) => { e.stopPropagation(); move(i, 1); }} className="text-muted-foreground hover:text-foreground p-1">
                  <ArrowDown size={14} />
                </button>
                <button onClick={(e) => { e.stopPropagation(); setDeleteTarget(s); }} className="text-destructive hover:opacity-80 p-1">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="Editar destacado">
            <Field label="Etiqueta">
              <Input value={form.badge} onChange={(e) => update({ badge: e.target.value })} placeholder="EVENTOS" />
            </Field>
            <Field label="Título">
              <Input value={form.title} onChange={(e) => update({ title: e.target.value })} />
            </Field>
            <Field label="Subtítulo">
              <Textarea rows={2} value={form.subtitle} onChange={(e) => update({ subtitle: e.target.value })} />
            </Field>
            <Field label="Imagen de fondo (archivo)">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleImageFile(e.target.files[0])}
                className="w-full text-small text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary file:text-primary-foreground file:font-museo file:font-bold"
              />
            </Field>
            <Field label="…o URL externa de imagen" hint="Si escribes una URL, tiene prioridad sobre el archivo subido.">
              <Input
                value={form.imageUrl}
                onChange={(e) => {
                  update({ imageUrl: e.target.value });
                  if (e.target.value) setPreview(e.target.value);
                }}
                placeholder="https://..."
              />
            </Field>
            <datalist id="hero-destinos">
              {HERO_DESTINATIONS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </datalist>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Texto botón principal">
                <Input value={form.primaryLabel} onChange={(e) => update({ primaryLabel: e.target.value })} />
              </Field>
              <Field
                label="Enlace botón principal"
                hint="Elige una página del sitio o pega una URL completa (https://...)."
              >
                <Input
                  list="hero-destinos"
                  value={form.primaryHref}
                  onChange={(e) => update({ primaryHref: e.target.value })}
                  placeholder="/a-la-carta"
                />
              </Field>
              <Field label="Texto botón secundario">
                <Input value={form.secondaryLabel} onChange={(e) => update({ secondaryLabel: e.target.value })} />
              </Field>
              <Field
                label="Enlace botón secundario"
                hint="Si lo dejas vacío, el botón no se mostrará."
              >
                <Input
                  list="hero-destinos"
                  value={form.secondaryHref}
                  onChange={(e) => update({ secondaryHref: e.target.value })}
                  placeholder="/charangas-2026"
                />
              </Field>
            </div>

          </Panel>

          <Panel title="Vista previa">
            <div className="relative aspect-[16/8] w-full media-frame media-scrim overflow-hidden flex items-end">
              {preview && <img src={preview} alt="" className="absolute inset-0 w-full h-full object-cover" />}
              <div className="relative p-6 space-y-3 z-10">
                {form.badge && <span className="badge-cat-brand">{form.badge}</span>}
                <h2 className="brand-title text-h1">{form.title || "Título del destacado"}</h2>
                {form.subtitle && <p className="text-muted-foreground max-w-lg">{form.subtitle}</p>}
                <div className="flex gap-3 pt-2">
                  {form.primaryLabel && <Button>{form.primaryLabel}</Button>}
                  {form.secondaryLabel && <Button variant="outline">{form.secondaryLabel}</Button>}
                </div>
              </div>
            </div>
          </Panel>
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Eliminar destacado"
        description={`¿Seguro que quieres eliminar "${deleteTarget?.title}"?`}
        confirmLabel={deleting ? "Eliminando..." : "Eliminar"}
        destructive
        loading={deleting}
        onConfirm={doDelete}
      />
    </AdminPage>
  );
};

export default AdminHero;
