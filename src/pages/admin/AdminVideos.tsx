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
  AvailabilityDialog,
  AvailabilityFields,
  type AvailabilityValue,
} from "./AdminVideoAvailability";
import { daysUntilExpiry, isVideoExpired } from "@/hooks/useVideos";
import {
  Trash2,
  Upload,
  GripVertical,
  Plus,
  Star,
  Search,
  Youtube,
  FileVideo,
  AlertTriangle,
  Save,
  CalendarOff,
  CalendarClock,
} from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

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
        bucketName: "videos",
        objectName: path,
        contentType: file.type || "video/mp4",
        cacheControl: "3600",
      },
      chunkSize: 6 * 1024 * 1024,
      onError: (error) => reject(error),
      onProgress: (bytesSent, bytesTotal) => {
        onProgress(Math.round((bytesSent / bytesTotal) * 100));
      },
      onSuccess: () => resolve(),
    });

    upload.findPreviousUploads().then((previous) => {
      if (previous.length) upload.resumeFromPreviousUpload(previous[0]);
      upload.start();
    });
  });
}

function getVideoDuration(file: File): Promise<number | null> {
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

interface VideoRow {
  id: string;
  title: string;
  storage_path: string | null;
  youtube_id: string | null;
  category: string | null;
  description: string | null;
  featured: boolean;
  sort_order: number;
  created_at: string;
  available_until: string | null;
  expired_message: string | null;
  expired_visibility: string;
}

const EMPTY_AVAILABILITY: AvailabilityValue = {
  availableUntil: null,
  expiredMessage: "",
  expiredVisibility: "hidden",
};

function parseYoutubeId(input: string): string | null {
  const s = input.trim();
  if (!s) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  try {
    const url = new URL(s);
    if (url.hostname.includes("youtu.be")) {
      const id = url.pathname.slice(1);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (url.hostname.includes("youtube.com")) {
      const v = url.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split("/");
      const last = parts[parts.length - 1];
      return /^[a-zA-Z0-9_-]{11}$/.test(last) ? last : null;
    }
  } catch {
    return null;
  }
  return null;
}

const CategoryPicker = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) => {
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

const AdminVideos = () => {
  const { categories: dbCategories } = useCategories();
  const [videos, setVideos] = useState<VideoRow[]>([]);
  const [mode, setMode] = useState<"file" | "youtube">("youtube");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [featured, setFeatured] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragId, setDragId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [listFilter, setListFilter] = useState("all");
  const [orderDirty, setOrderDirty] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<VideoRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [availability, setAvailability] = useState<AvailabilityValue>(EMPTY_AVAILABILITY);
  const [availTarget, setAvailTarget] = useState<VideoRow | null>(null);

  const loadVideos = useCallback(async () => {
    const { data } = await supabase
      .from("videos")
      .select("id, title, storage_path, youtube_id, category, description, featured, sort_order, created_at, available_until, expired_message, expired_visibility")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    setVideos((data ?? []) as VideoRow[]);
  }, []);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  const categoryNames = Array.from(
    new Set([...dbCategories.map((c) => c.name), ...videos.map((v) => v.category).filter(Boolean) as string[]]),
  ).sort((a, b) => a.localeCompare(b, "es"));

  const nextSortOrder = () => (videos.length ? Math.max(...videos.map((v) => v.sort_order)) + 1 : 1);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Escribe un título");
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    const session = sessionData.session!;
    const userId = session.user.id;
    const cat = category.trim() || null;

    if (mode === "youtube") {
      const ytId = parseYoutubeId(youtubeUrl);
      if (!ytId) {
        toast.error("Enlace de YouTube no válido");
        return;
      }
      setUploading(true);
      try {
        const { error: dbErr } = await supabase.from("videos").insert({
          title: title.trim(),
          youtube_id: ytId,
          uploaded_by: userId,
          category: cat,
          description: description.trim() || null,
          featured,
          sort_order: nextSortOrder(),
          available_until: availability.availableUntil,
          expired_message: availability.expiredMessage.trim() || null,
          expired_visibility: availability.expiredVisibility,
        });
        if (dbErr) throw dbErr;
        toast.success("Vídeo de YouTube añadido");
        setTitle("");
        setYoutubeUrl("");
        setDescription("");
        setFeatured(false);
        setCategory("");
        setAvailability(EMPTY_AVAILABILITY);
        loadVideos();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Error al añadir");
      } finally {
        setUploading(false);
      }
      return;
    }

    if (!file) {
      toast.error("Selecciona un archivo de vídeo");
      return;
    }
    setUploading(true);
    setProgress(0);
    try {
      const duration = await getVideoDuration(file);
      const ext = file.name.split(".").pop();
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;

      await uploadResumable(file, path, session.access_token, setProgress);

      const { error: dbErr } = await supabase.from("videos").insert({
        title: title.trim(),
        storage_path: path,
        uploaded_by: userId,
        category: cat,
        description: description.trim() || null,
        featured,
        sort_order: nextSortOrder(),
        duration_seconds: duration,
        available_until: availability.availableUntil,
        expired_message: availability.expiredMessage.trim() || null,
        expired_visibility: availability.expiredVisibility,
      });
      if (dbErr) throw dbErr;
      toast.success("Vídeo subido correctamente");
      setTitle("");
      setFile(null);
      setDescription("");
      setFeatured(false);
      setCategory("");
      setAvailability(EMPTY_AVAILABILITY);
      const inputEl = document.getElementById("video-file") as HTMLInputElement | null;
      if (inputEl) inputEl.value = "";
      loadVideos();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al subir");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const confirmDelete = async () => {
    const v = deleteTarget;
    if (!v) return;
    setDeleting(true);
    if (v.storage_path) {
      await supabase.storage.from("videos").remove([v.storage_path]);
    }
    const { error } = await supabase.from("videos").delete().eq("id", v.id);
    setDeleting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setDeleteTarget(null);
    toast.success("Vídeo eliminado");
    loadVideos();
  };

  const handleDrop = (targetId: string) => {
    if (!dragId || dragId === targetId) {
      setDragId(null);
      return;
    }
    const current = [...videos];
    const from = current.findIndex((v) => v.id === dragId);
    const to = current.findIndex((v) => v.id === targetId);
    if (from === -1 || to === -1) return;
    const [moved] = current.splice(from, 1);
    current.splice(to, 0, moved);
    const reordered = current.map((v, i) => ({ ...v, sort_order: i + 1 }));
    setVideos(reordered);
    setDragId(null);
    setOrderDirty(true);
  };

  const applyOrder = async () => {
    setSavingOrder(true);
    const results = await Promise.all(
      videos.map((v) => supabase.from("videos").update({ sort_order: v.sort_order }).eq("id", v.id)),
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

  const updateCategory = async (v: VideoRow, value: string) => {
    const cat = value === "__none__" ? null : value;
    const prev = v.category;
    setVideos((list) => list.map((x) => (x.id === v.id ? { ...x, category: cat } : x)));
    const { error } = await supabase.from("videos").update({ category: cat }).eq("id", v.id);
    if (error) {
      toast.error(error.message);
      setVideos((list) => list.map((x) => (x.id === v.id ? { ...x, category: prev } : x)));
      return;
    }
    toast.success("Categoría actualizada");
  };

  const toggleFeatured = async (v: VideoRow) => {
    const next = !v.featured;
    setVideos((prev) => prev.map((x) => (x.id === v.id ? { ...x, featured: next } : x)));
    const { error } = await supabase.from("videos").update({ featured: next }).eq("id", v.id);
    if (error) {
      toast.error(error.message);
      setVideos((prev) => prev.map((x) => (x.id === v.id ? { ...x, featured: !next } : x)));
      return;
    }
    toast.success(next ? "Marcado como destacado" : "Quitado de destacados");
  };

  const query = search.trim().toLowerCase();
  const filteredVideos = videos.filter(
    (v) =>
      (listFilter === "all" || (listFilter === "__none__" ? !v.category : v.category === listFilter)) &&
      (!query || v.title.toLowerCase().includes(query)),
  );
  const canReorder = listFilter === "all" && !query;

  return (
    <AdminPage
      title="Vídeos"
      description="Sube y gestiona los vídeos publicados en A la Carta."
      actions={
        orderDirty && (
          <Button onClick={applyOrder} disabled={savingOrder}>
            <Save size={16} /> {savingOrder ? "Guardando..." : "Aplicar cambios"}
          </Button>
        )
      }
    >
      <Panel title="Subir nuevo vídeo">
        <form onSubmit={handleUpload} className="space-y-5">
          <div className="flex gap-2">
            <Button
              type="button"
              variant={mode === "youtube" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setMode("youtube")}
            >
              Enlace de YouTube (galas grandes)
            </Button>
            <Button
              type="button"
              variant={mode === "file" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setMode("file")}
            >
              Subir archivo (clips cortos)
            </Button>
          </div>

          <Field label="Título">
            <Input required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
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
              placeholder="Breve descripción del vídeo (se muestra en el destacado y en la ficha)"
            />
          </Field>

          <label className="flex items-center gap-3 cursor-pointer select-none">
            <Switch checked={featured} onCheckedChange={setFeatured} />
            <span className="text-small font-medium">
              Marcar como destacado (aparece en la cabecera de A la Carta)
            </span>
          </label>

          {mode === "youtube" ? (
            <Field
              label="Enlace o ID de YouTube"
              hint='Recomendado para galas completas (2-3 GB). Sube el vídeo a YouTube como oculto/no listado y pega aquí el enlace. Sin límites de tamaño y se ve en todos los navegadores.'
            >
              <Input
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
              />
            </Field>
          ) : (
            <Field
              label="Archivo de vídeo"
              hint="Solo para clips cortos (límite de tamaño de la plataforma). Usa MP4 con códec H.264; los vídeos en H.265/HEVC no se ven en la mayoría de navegadores (solo se oye el audio). Para galas completas, usa el enlace de YouTube."
            >
              <input
                id="video-file"
                type="file"
                accept="video/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="w-full text-small text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary file:text-primary-foreground file:font-museo file:font-bold"
              />
            </Field>
          )}

          <div className="border-t border-border pt-5">
            <p className="mb-4 text-small font-museo font-bold uppercase tracking-wide text-muted-foreground">
              Derechos de emisión
            </p>
            <AvailabilityFields value={availability} onChange={setAvailability} />
          </div>

          <Button type="submit" disabled={uploading}>
            <Upload size={18} />
            {uploading
              ? mode === "youtube"
                ? "Guardando..."
                : `Subiendo... ${progress}%`
              : mode === "youtube"
                ? "Añadir vídeo"
                : "Subir vídeo"}
          </Button>
          {uploading && (
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
          )}
        </form>
      </Panel>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-h3">
            Vídeos publicados <span className="text-small text-muted-foreground font-museo font-normal">({videos.length})</span>
          </h2>
        </div>
        <p className="text-small text-muted-foreground">
          Arrastra los vídeos para cambiar el orden en el que aparecen en "A la Carta". Los cambios de orden solo se guardan al pulsar <strong>Aplicar cambios</strong>.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por título..."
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
          <div className="flex items-center gap-2 text-small text-primary bg-primary/10 border border-primary/30 rounded-lg px-4 py-2.5">
            <AlertTriangle size={16} />
            Has cambiado el orden. Pulsa "Aplicar cambios" para guardarlo.
          </div>
        )}
        {!canReorder && (
          <p className="text-meta text-muted-foreground">Quita la búsqueda y el filtro para poder reordenar los vídeos.</p>
        )}

        {filteredVideos.length === 0 ? (
          <EmptyState
            icon={FileVideo}
            title={videos.length === 0 ? "Aún no hay vídeos" : "No hay vídeos que coincidan"}
            description={videos.length === 0 ? "Sube tu primer vídeo con el formulario de arriba." : "Prueba a cambiar la búsqueda o el filtro."}
          />
        ) : (
          <div className="space-y-3">
            {filteredVideos.map((v) => {
              const thumb = v.youtube_id ? `https://i.ytimg.com/vi/${v.youtube_id}/hqdefault.jpg` : null;
              const expired = isVideoExpired({ availableUntil: v.available_until });
              const days = daysUntilExpiry({ availableUntil: v.available_until });
              return (
                <div
                  key={v.id}
                  draggable={canReorder}
                  onDragStart={() => canReorder && setDragId(v.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => canReorder && handleDrop(v.id)}
                  className={`flex items-center gap-3 surface p-3 transition-opacity duration-200 ease-brand ${
                    canReorder ? "cursor-move" : ""
                  } ${dragId === v.id ? "opacity-50" : ""}`}
                >
                  {canReorder && <GripVertical size={18} className="text-muted-foreground shrink-0" />}
                  <div className="group relative shrink-0">
                    <div className="w-24 h-14 rounded-media overflow-hidden bg-background-deep flex items-center justify-center">
                      {thumb ? (
                        <img src={thumb} alt={v.title} className="w-full h-full object-cover" />
                      ) : (
                        <FileVideo size={22} className="text-muted-foreground" />
                      )}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="font-medium truncate block">{v.title}</span>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="badge-cat">
                        {v.youtube_id ? <Youtube size={12} /> : <FileVideo size={12} />}
                        {v.youtube_id ? "YouTube" : "Archivo"}
                      </span>
                      {expired ? (
                        <span className="badge-cat bg-destructive/15 text-destructive">
                          <CalendarOff size={12} /> Caducado
                        </span>
                      ) : (
                        days !== null &&
                        days <= 30 && (
                          <span className="badge-cat bg-amber-500/15 text-amber-500">
                            <CalendarClock size={12} />
                            {days <= 0 ? "Caduca hoy" : `Caduca en ${days} d\u00edas`}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                  <Select value={v.category ?? "__none__"} onValueChange={(val) => updateCategory(v, val)}>
                    <SelectTrigger className="shrink-0 w-40">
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
                    onClick={() => toggleFeatured(v)}
                    title={v.featured ? "Quitar de destacados" : "Marcar como destacado"}
                    className={`shrink-0 transition-colors duration-200 ease-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md p-1 ${
                      v.featured ? "text-primary" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Star size={18} className={v.featured ? "fill-current" : ""} />
                  </button>
                  <button
                    onClick={() => {
                      setAvailability({
                        availableUntil: v.available_until,
                        expiredMessage: v.expired_message ?? "",
                        expiredVisibility: v.expired_visibility === "badge" ? "badge" : "hidden",
                      });
                      setAvailTarget(v);
                    }}
                    title="Disponibilidad y caducidad"
                    className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors duration-200 ease-brand hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <CalendarOff size={18} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(v)}
                    title="Eliminar"
                    className="text-destructive hover:opacity-80 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md p-1 transition-opacity duration-200 ease-brand"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AvailabilityDialog
        open={!!availTarget}
        onOpenChange={(open) => !open && setAvailTarget(null)}
        videoId={availTarget?.id ?? null}
        videoTitle={availTarget?.title ?? ""}
        initial={{
          availableUntil: availTarget?.available_until ?? null,
          expiredMessage: availTarget?.expired_message ?? "",
          expiredVisibility: availTarget?.expired_visibility === "badge" ? "badge" : "hidden",
        }}
        onSaved={loadVideos}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="¿Eliminar este vídeo?"
        description={`Vas a eliminar "${deleteTarget?.title}". Esta acción no se puede deshacer.`}
        confirmLabel={deleting ? "Eliminando..." : "Eliminar"}
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </AdminPage>
  );
};

export default AdminVideos;
