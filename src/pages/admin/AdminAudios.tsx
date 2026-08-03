import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import * as tus from "tus-js-client";
import { toast } from "sonner";
import { useCategories, slugify } from "@/hooks/useCategories";
import { AdminPage, Panel, Field, ConfirmDialog } from "./AdminUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/StateBlocks";
import {
  AlertTriangle,
  AudioLines,
  GripVertical,
  Music,
  Plus,
  Save,
  Search,
  Star,
  Trash2,
  Upload,
  Video,
} from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
const BUCKET = "audios";

function uploadResumable(
  file: File,
  path: string,
  accessToken: string,
  onProgress: (pct: number) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const upload = new tus.Upload(file, {
      endpoint: `${SUPABASE_URL}/storage/v1/upload/resumable`,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: {
        authorization: `Bearer ${accessToken}`,
        apikey: SUPABASE_KEY,
        "x-upsert": "true",
      },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      metadata: {
        bucketName: BUCKET,
        objectName: path,
        contentType: file.type || "application/octet-stream",
        cacheControl: "3600",
      },
      chunkSize: 6 * 1024 * 1024,
      onError: (error) => reject(error),
      onProgress: (sent, total) => onProgress(Math.round((sent / total) * 100)),
      onSuccess: () => resolve(),
    });

    upload.findPreviousUploads().then((previous) => {
      if (previous.length) upload.resumeFromPreviousUpload(previous[0]);
      upload.start();
    });
  });
}

function getMediaDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    try {
      const el = document.createElement("video");
      el.preload = "metadata";
      el.onloadedmetadata = () => {
        const d = isFinite(el.duration) ? Math.round(el.duration) : null;
        URL.revokeObjectURL(el.src);
        resolve(d);
      };
      el.onerror = () => resolve(null);
      el.src = URL.createObjectURL(file);
    } catch {
      resolve(null);
    }
  });
}

interface AudioRow {
  id: string;
  title: string;
  artist: string | null;
  category: string | null;
  description: string | null;
  storage_path: string | null;
  cover_path: string | null;
  media_kind: string;
  featured: boolean;
  sort_order: number;
  created_at: string;
}

const CategoryPicker = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
  const { categories, invalidate } = useCategories();
  const [adding, setAdding] = useState(false);
  const [newCat, setNewCat] = useState("");

  const confirmNew = async () => {
    const name = newCat.trim();
    if (!name) return;
    const { error } = await supabase
      .from("categories")
      .insert({ name, slug: slugify(name), sort_order: categories.length });
    if (error) {
      toast.error("No se pudo crear la categoría");
      return;
    }
    invalidate();
    onChange(name);
    setNewCat("");
    setAdding(false);
    toast.success("Categoría creada");
  };

  if (adding) {
    return (
      <div className="flex gap-2">
        <Input
          autoFocus
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              confirmNew();
            }
          }}
          placeholder="Nombre de la nueva categoría"
        />
        <Button type="button" onClick={confirmNew}>Añadir</Button>
        <Button type="button" variant="ghost" onClick={() => { setAdding(false); setNewCat(""); }}>
          Cancelar
        </Button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <Select value={value || "__none__"} onValueChange={(v) => onChange(v === "__none__" ? "" : v)}>
        <SelectTrigger className="flex-1">
          <SelectValue placeholder="Sin categoría" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__none__">Sin categoría</SelectItem>
          {categories.map((c) => (
            <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="button" variant="outline" onClick={() => setAdding(true)}>
        <Plus size={16} /> Nueva
      </Button>
    </div>
  );
};

const CoverThumb = ({ path, kind }: { path: string | null; kind: string }) => {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    if (!path) {
      setUrl(null);
      return;
    }
    supabase.storage
      .from(BUCKET)
      .createSignedUrl(path, 60 * 60)
      .then(({ data }) => active && setUrl(data?.signedUrl ?? null));
    return () => {
      active = false;
    };
  }, [path]);

  return (
    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-media bg-background-deep flex items-center justify-center">
      {url ? (
        <img src={url} alt="Carátula" className="h-full w-full object-cover" />
      ) : kind === "video" ? (
        <Video size={20} className="text-muted-foreground" />
      ) : (
        <Music size={20} className="text-muted-foreground" />
      )}
    </div>
  );
};

const AdminAudios = () => {
  const { categories: dbCategories } = useCategories();
  const [rows, setRows] = useState<AudioRow[]>([]);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [featured, setFeatured] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [search, setSearch] = useState("");
  const [listFilter, setListFilter] = useState("all");
  const [dragId, setDragId] = useState<string | null>(null);
  const [orderDirty, setOrderDirty] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AudioRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("audios")
      .select("id, title, artist, category, description, storage_path, cover_path, media_kind, featured, sort_order, created_at")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    setRows((data ?? []) as AudioRow[]);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const categoryNames = Array.from(
    new Set([
      ...dbCategories.map((c) => c.name),
      ...(rows.map((r) => r.category).filter(Boolean) as string[]),
    ]),
  ).sort((a, b) => a.localeCompare(b, "es"));

  const nextSortOrder = () => (rows.length ? Math.max(...rows.map((r) => r.sort_order)) + 1 : 1);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Escribe un título");
      return;
    }
    if (!file) {
      toast.error("Selecciona un archivo de audio o vídeo");
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    const session = sessionData.session;
    if (!session) {
      toast.error("Sesión caducada, vuelve a iniciar sesión");
      return;
    }
    const userId = session.user.id;
    const kind = file.type.startsWith("video") ? "video" : "audio";

    setUploading(true);
    setProgress(0);
    try {
      const duration = await getMediaDuration(file);
      const ext = file.name.split(".").pop()?.toLowerCase() || "mp3";
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;
      await uploadResumable(file, path, session.access_token, setProgress);

      let coverPath: string | null = null;
      if (cover) {
        const cext = cover.name.split(".").pop()?.toLowerCase() || "jpg";
        coverPath = `${userId}/covers/${crypto.randomUUID()}.${cext}`;
        const { error: coverErr } = await supabase.storage
          .from(BUCKET)
          .upload(coverPath, cover, { cacheControl: "3600", upsert: false });
        if (coverErr) {
          coverPath = null;
          toast.error("La carátula no se pudo subir, se guardará sin ella");
        }
      }

      const { error: dbErr } = await supabase.from("audios").insert({
        title: title.trim(),
        artist: artist.trim() || null,
        category: category.trim() || null,
        description: description.trim() || null,
        storage_path: path,
        cover_path: coverPath,
        media_kind: kind,
        duration_seconds: duration,
        featured,
        sort_order: nextSortOrder(),
        uploaded_by: userId,
      });
      if (dbErr) throw dbErr;

      toast.success("Contenido publicado en Audio");
      setTitle("");
      setArtist("");
      setCategory("");
      setDescription("");
      setFeatured(false);
      setFile(null);
      setCover(null);
      const mediaInput = document.getElementById("audio-file") as HTMLInputElement | null;
      if (mediaInput) mediaInput.value = "";
      const coverInput = document.getElementById("audio-cover") as HTMLInputElement | null;
      if (coverInput) coverInput.value = "";
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al subir");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const confirmDelete = async () => {
    const row = deleteTarget;
    if (!row) return;
    setDeleting(true);
    const paths = [row.storage_path, row.cover_path].filter(Boolean) as string[];
    if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
    const { error } = await supabase.from("audios").delete().eq("id", row.id);
    setDeleting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setDeleteTarget(null);
    toast.success("Eliminado");
    load();
  };

  const handleDrop = (targetId: string) => {
    if (!dragId || dragId === targetId) {
      setDragId(null);
      return;
    }
    const current = [...rows];
    const from = current.findIndex((r) => r.id === dragId);
    const to = current.findIndex((r) => r.id === targetId);
    if (from === -1 || to === -1) return;
    const [moved] = current.splice(from, 1);
    current.splice(to, 0, moved);
    setRows(current.map((r, i) => ({ ...r, sort_order: i + 1 })));
    setDragId(null);
    setOrderDirty(true);
  };

  const applyOrder = async () => {
    setSavingOrder(true);
    const results = await Promise.all(
      rows.map((r) => supabase.from("audios").update({ sort_order: r.sort_order }).eq("id", r.id)),
    );
    setSavingOrder(false);
    const err = results.find((r) => r.error)?.error;
    if (err) {
      toast.error(err.message);
      return;
    }
    setOrderDirty(false);
    toast.success("Orden actualizado");
  };

  const updateCategory = async (row: AudioRow, value: string) => {
    const cat = value === "__none__" ? null : value;
    const prev = row.category;
    setRows((list) => list.map((x) => (x.id === row.id ? { ...x, category: cat } : x)));
    const { error } = await supabase.from("audios").update({ category: cat }).eq("id", row.id);
    if (error) {
      toast.error(error.message);
      setRows((list) => list.map((x) => (x.id === row.id ? { ...x, category: prev } : x)));
      return;
    }
    toast.success("Categoría actualizada");
  };

  const toggleFeatured = async (row: AudioRow) => {
    const next = !row.featured;
    setRows((list) => list.map((x) => (x.id === row.id ? { ...x, featured: next } : x)));
    const { error } = await supabase.from("audios").update({ featured: next }).eq("id", row.id);
    if (error) {
      toast.error(error.message);
      setRows((list) => list.map((x) => (x.id === row.id ? { ...x, featured: !next } : x)));
    }
  };

  const query = search.trim().toLowerCase();
  const filtered = rows.filter(
    (r) =>
      (listFilter === "all" || (listFilter === "__none__" ? !r.category : r.category === listFilter)) &&
      (!query || r.title.toLowerCase().includes(query) || (r.artist ?? "").toLowerCase().includes(query)),
  );
  const canReorder = listFilter === "all" && !query;

  return (
    <AdminPage
      title="Audio"
      description="Sube remasterizaciones de actuaciones en audio (MP3, WAV) o vídeo (MP4) con su carátula."
      actions={
        orderDirty && (
          <Button onClick={applyOrder} disabled={savingOrder}>
            <Save size={16} /> {savingOrder ? "Guardando..." : "Aplicar cambios"}
          </Button>
        )
      }
    >
      <Panel title="Subir nuevo contenido">
        <form onSubmit={handleUpload} className="space-y-5">
          <Field label="Título">
            <Input required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>

          <Field label="Artista o grupo" hint="Opcional. Se muestra bajo el título.">
            <Input maxLength={200} value={artist} onChange={(e) => setArtist(e.target.value)} />
          </Field>

          <Field label="Categoría">
            <CategoryPicker value={category} onChange={setCategory} />
          </Field>

          <Field label="Descripción">
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Breve descripción de la actuación"
            />
          </Field>

          <Field
            label="Archivo de audio o vídeo"
            hint="Acepta MP3, WAV, M4A, OGG y MP4. Los archivos de vídeo se reproducen con imagen; el resto como audio con carátula. Usa MP4 con códec H.264 para máxima compatibilidad."
          >
            <input
              id="audio-file"
              type="file"
              accept="audio/*,video/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full text-small text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary file:text-primary-foreground file:font-museo file:font-bold"
            />
          </Field>

          <Field label="Carátula (imagen)" hint="Recomendado formato cuadrado (por ejemplo 1000x1000 px).">
            <div className="flex items-center gap-4">
              <input
                id="audio-cover"
                type="file"
                accept="image/*"
                onChange={(e) => setCover(e.target.files?.[0] ?? null)}
                className="w-full text-small text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-secondary file:text-secondary-foreground file:font-museo file:font-bold"
              />
              {cover && (
                <img
                  src={URL.createObjectURL(cover)}
                  alt="Vista previa de la carátula"
                  className="h-16 w-16 shrink-0 rounded-media object-cover"
                />
              )}
            </div>
          </Field>

          <label className="flex cursor-pointer select-none items-center gap-3">
            <Switch checked={featured} onCheckedChange={setFeatured} />
            <span className="text-small font-medium">Marcar como destacado</span>
          </label>

          <Button type="submit" disabled={uploading}>
            <Upload size={18} /> {uploading ? `Subiendo... ${progress}%` : "Subir contenido"}
          </Button>
          {uploading && (
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
          )}
        </form>
      </Panel>

      <div className="space-y-4">
        <h2 className="text-h3">
          Publicado en Audio{" "}
          <span className="text-small font-museo font-normal text-muted-foreground">({rows.length})</span>
        </h2>
        <p className="text-small text-muted-foreground">
          Arrastra para cambiar el orden. Los cambios se guardan al pulsar <strong>Aplicar cambios</strong>.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por título o artista..."
              className="pl-9"
            />
          </div>
          <Select value={listFilter} onValueChange={setListFilter}>
            <SelectTrigger className="sm:w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las categorías</SelectItem>
              <SelectItem value="__none__">Sin categoría</SelectItem>
              {categoryNames.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {orderDirty && (
          <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-small text-primary">
            <AlertTriangle size={16} />
            Has cambiado el orden. Pulsa "Aplicar cambios" para guardarlo.
          </div>
        )}
        {!canReorder && (
          <p className="text-meta text-muted-foreground">
            Quita la búsqueda y el filtro para poder reordenar.
          </p>
        )}

        {filtered.length === 0 ? (
          <EmptyState
            icon={AudioLines}
            title={rows.length === 0 ? "Aún no hay contenido de audio" : "Nada coincide con la búsqueda"}
            description={
              rows.length === 0
                ? "Sube tu primera remasterización con el formulario de arriba."
                : "Prueba a cambiar la búsqueda o el filtro."
            }
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((row) => (
              <div
                key={row.id}
                draggable={canReorder}
                onDragStart={() => canReorder && setDragId(row.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => canReorder && handleDrop(row.id)}
                className={`surface flex items-center gap-3 p-3 transition-opacity duration-200 ease-brand ${
                  canReorder ? "cursor-move" : ""
                } ${dragId === row.id ? "opacity-50" : ""}`}
              >
                {canReorder && <GripVertical size={18} className="shrink-0 text-muted-foreground" />}
                <CoverThumb path={row.cover_path} kind={row.media_kind} />
                <div className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{row.title}</span>
                  <span className="badge-cat mt-1">
                    {row.media_kind === "video" ? <Video size={12} /> : <AudioLines size={12} />}
                    {row.media_kind === "video" ? "Vídeo" : "Audio"}
                  </span>
                  {row.artist && (
                    <span className="ml-2 text-meta text-muted-foreground">{row.artist}</span>
                  )}
                </div>
                <Select value={row.category ?? "__none__"} onValueChange={(v) => updateCategory(row, v)}>
                  <SelectTrigger className="w-40 shrink-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Sin categoría</SelectItem>
                    {categoryNames.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <button
                  onClick={() => toggleFeatured(row)}
                  title={row.featured ? "Quitar de destacados" : "Marcar como destacado"}
                  className={`shrink-0 rounded-md p-1 transition-colors duration-200 ease-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    row.featured ? "text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Star size={18} className={row.featured ? "fill-current" : ""} />
                </button>
                <button
                  onClick={() => setDeleteTarget(row)}
                  title="Eliminar"
                  className="shrink-0 rounded-md p-1 text-destructive transition-opacity duration-200 ease-brand hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="¿Eliminar este contenido?"
        description={`Vas a eliminar "${deleteTarget?.title}". Esta acción no se puede deshacer.`}
        confirmLabel={deleting ? "Eliminando..." : "Eliminar"}
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </AdminPage>
  );
};

export default AdminAudios;
