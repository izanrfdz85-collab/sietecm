import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Bold,
  Eye,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  Newspaper,
  Plus,
  Quote,
  Trash2,
  Type,
} from "lucide-react";
import { AdminPage, ConfirmDialog, Field, Panel } from "./AdminUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/StateBlocks";
import { cn } from "@/lib/utils";
import {
  formatNewsDate,
  newsSlug,
  signNewsPaths,
  uploadNewsImage,
  useNews,
  type NewsItem,
} from "@/hooks/useNews";

interface FormState {
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  body: string;
  coverPath: string | null;
  publishedAt: string;
  status: "published" | "draft";
}

const emptyForm = (): FormState => ({
  title: "",
  slug: "",
  category: "",
  excerpt: "",
  body: "",
  coverPath: null,
  publishedAt: new Date().toISOString().slice(0, 16),
  status: "draft",
});

const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/* ---------------------------------------------------------------- */
/* Editor enriquecido sencillo                                      */
/* ---------------------------------------------------------------- */
const RichEditor = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value === "" ? "" : null]);

  const exec = (command: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(command, false, arg);
    onChange(ref.current?.innerHTML ?? "");
  };

  const insertImage = async (file: File) => {
    setUploading(true);
    try {
      const path = await uploadNewsImage(file);
      const urls = await signNewsPaths([path]);
      const url = urls[path];
      if (url) exec("insertHTML", `<img src="${url}" alt="" data-path="${path}" />`);
    } catch {
      toast.error("No se pudo subir la imagen");
    } finally {
      setUploading(false);
    }
  };

  const tools = [
    { icon: Bold, label: "Negrita", run: () => exec("bold") },
    { icon: Italic, label: "Cursiva", run: () => exec("italic") },
    { icon: Type, label: "Subtítulo", run: () => exec("formatBlock", "<h2>") },
    { icon: Quote, label: "Cita", run: () => exec("formatBlock", "<blockquote>") },
    { icon: List, label: "Lista", run: () => exec("insertUnorderedList") },
    {
      icon: Link2,
      label: "Enlace",
      run: () => {
        const url = window.prompt("URL del enlace");
        if (url) exec("createLink", url);
      },
    },
  ];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-muted/30 p-1.5">
        {tools.map(({ icon: Icon, label, run }) => (
          <button
            key={label}
            type="button"
            title={label}
            onClick={run}
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
          >
            <Icon size={16} />
          </button>
        ))}
        <label
          title="Insertar imagen"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
        >
          <ImageIcon size={16} />
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) insertImage(file);
              e.target.value = "";
            }}
          />
        </label>
        {uploading && <span className="ml-1 text-meta text-muted-foreground">Subiendo…</span>}
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
        className="prose-cas min-h-[280px] w-full rounded-lg border border-border bg-background px-4 py-3 text-body outline-none focus-visible:ring-2 focus-visible:ring-primary"
      />
    </div>
  );
};

/* ---------------------------------------------------------------- */

const AdminNoticias = () => {
  const { news, loading, reload } = useNews({ all: true });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<NewsItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () =>
      news.filter((n) =>
        search ? n.title.toLowerCase().includes(search.toLowerCase()) : true,
      ),
    [news, search],
  );

  const selectArticle = (item: NewsItem) => {
    setSelectedId(item.id);
    setForm({
      title: item.title,
      slug: item.slug,
      category: item.category ?? "",
      excerpt: item.excerpt ?? "",
      body: item.body,
      coverPath: item.coverPath,
      publishedAt: toLocalInput(item.publishedAt),
      status: item.status,
    });
    setCoverPreview(item.coverUrl);
    setPreview(false);
  };

  const startNew = () => {
    setSelectedId(null);
    setForm(emptyForm());
    setCoverPreview(null);
    setPreview(false);
  };

  const update = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));

  const handleCover = async (file: File) => {
    try {
      const path = await uploadNewsImage(file);
      const urls = await signNewsPaths([path]);
      update({ coverPath: path });
      setCoverPreview(urls[path] ?? null);
    } catch {
      toast.error("No se pudo subir la portada");
    }
  };

  const save = async () => {
    if (!form.title.trim()) {
      toast.error("La noticia necesita un título");
      return;
    }
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      slug: (form.slug.trim() ? newsSlug(form.slug) : newsSlug(form.title)),
      category: form.category.trim() || null,
      excerpt: form.excerpt.trim() || null,
      body: form.body,
      cover_path: form.coverPath,
      published_at: new Date(form.publishedAt).toISOString(),
      status: form.status,
    };

    const { error } = selectedId
      ? await supabase.from("news").update(payload).eq("id", selectedId)
      : await supabase.from("news").insert(payload);

    setSaving(false);
    if (error) {
      toast.error(
        error.message.includes("duplicate")
          ? "Ya existe una noticia con esa URL (slug)"
          : "No se pudo guardar la noticia",
      );
      return;
    }
    toast.success(selectedId ? "Noticia actualizada" : "Noticia creada");
    await reload();
    if (!selectedId) startNew();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase.from("news").delete().eq("id", deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);
    if (error) {
      toast.error("No se pudo eliminar");
      return;
    }
    if (selectedId === deleteTarget.id) startNew();
    toast.success("Noticia eliminada");
    reload();
  };

  return (
    <AdminPage
      title="Noticias"
      description="Publica y gestiona la actualidad de CuencasTV. Los borradores no se muestran en la web."
      actions={
        <Button onClick={startNew}>
          <Plus size={18} /> Nueva noticia
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Panel title="Publicadas y borradores">
          <Input
            placeholder="Buscar por título…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {loading ? (
            <p className="text-small text-muted-foreground">Cargando…</p>
          ) : filtered.length === 0 ? (
            <EmptyState icon={Newspaper} title="Sin noticias" description="Crea la primera noticia." />
          ) : (
            <div className="space-y-1.5">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border p-2 transition-colors",
                    selectedId === item.id
                      ? "border-primary/40 bg-primary/10"
                      : "border-border hover:bg-foreground/5",
                  )}
                >
                  <button
                    onClick={() => selectArticle(item)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <span className="h-11 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                      {item.coverUrl && (
                        <img src={item.coverUrl} alt="" className="h-full w-full object-cover" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-small font-museo font-bold">
                        {item.title}
                      </span>
                      <span className="block text-meta text-muted-foreground">
                        {item.status === "published" ? "Publicado" : "Borrador"} ·{" "}
                        {formatNewsDate(item.publishedAt)} · {item.views} lecturas
                      </span>
                    </span>
                  </button>
                  <button
                    onClick={() => setDeleteTarget(item)}
                    className="p-1.5 text-muted-foreground transition-colors hover:text-destructive"
                    aria-label="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel
            title={selectedId ? "Editar noticia" : "Nueva noticia"}
            footer={
              <>
                <Button variant="ghost" onClick={() => setPreview((p) => !p)}>
                  <Eye size={18} /> {preview ? "Ocultar vista previa" : "Vista previa"}
                </Button>
                <Button onClick={save} disabled={saving}>
                  {saving ? "Guardando…" : "Guardar noticia"}
                </Button>
              </>
            }
          >
            <Field label="Título">
              <Input
                value={form.title}
                onChange={(e) =>
                  update({
                    title: e.target.value,
                    slug: selectedId ? form.slug : newsSlug(e.target.value),
                  })
                }
                placeholder="Titular de la noticia"
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Categoría">
                <Input
                  value={form.category}
                  onChange={(e) => update({ category: e.target.value })}
                  placeholder="Cultura, Deportes…"
                />
              </Field>
              <Field label="URL (slug)" hint={`/noticias/${form.slug || "titulo-de-la-noticia"}`}>
                <Input value={form.slug} onChange={(e) => update({ slug: e.target.value })} />
              </Field>
              <Field label="Fecha de publicación">
                <Input
                  type="datetime-local"
                  value={form.publishedAt}
                  onChange={(e) => update({ publishedAt: e.target.value })}
                />
              </Field>
              <Field label="Estado">
                <div className="flex gap-2">
                  {(["published", "draft"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => update({ status: s })}
                      className={cn(
                        "flex-1 rounded-lg border px-3 py-2 font-museo text-small font-bold transition-colors",
                        form.status === s
                          ? "border-transparent bg-gradient-brand text-primary-foreground"
                          : "border-border text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {s === "published" ? "Publicado" : "Borrador"}
                    </button>
                  ))}
                </div>
              </Field>
            </div>

            <Field label="Entradilla" hint="Resumen corto que aparece en el listado.">
              <Textarea
                rows={3}
                value={form.excerpt}
                onChange={(e) => update({ excerpt: e.target.value })}
              />
            </Field>

            <Field label="Imagen de portada">
              <div className="flex items-center gap-4">
                <span className="h-20 w-32 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                  {coverPreview && (
                    <img src={coverPreview} alt="" className="h-full w-full object-cover" />
                  )}
                </span>
                <label className="cursor-pointer">
                  <span className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-small font-museo font-bold text-muted-foreground transition-colors hover:text-foreground">
                    <ImageIcon size={16} /> Subir portada
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleCover(file);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </Field>

            <Field label="Cuerpo del artículo">
              <RichEditor value={form.body} onChange={(body) => update({ body })} />
            </Field>
          </Panel>

          {preview && (
            <Panel title="Vista previa">
              <article className="space-y-4">
                {coverPreview && (
                  <div className="media-frame aspect-video w-full">
                    <img src={coverPreview} alt="" className="h-full w-full object-cover" />
                  </div>
                )}
                {form.category && <span className="badge-cat">{form.category}</span>}
                <h1 className="text-h2">{form.title || "Sin título"}</h1>
                <p className="text-meta text-muted-foreground">
                  {formatNewsDate(new Date(form.publishedAt).toISOString())}
                </p>
                {form.excerpt && <p className="text-body text-muted-foreground">{form.excerpt}</p>}
                <div className="prose-cas" dangerouslySetInnerHTML={{ __html: form.body }} />
              </article>
            </Panel>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="¿Eliminar noticia?"
        description={`Se eliminará "${deleteTarget?.title ?? ""}" de forma permanente.`}
        confirmLabel="Eliminar"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </AdminPage>
  );
};

export default AdminNoticias;
