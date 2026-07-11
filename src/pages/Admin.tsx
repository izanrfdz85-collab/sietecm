import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import * as tus from "tus-js-client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "sonner";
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
  X,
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
}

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

const Admin = () => {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [videos, setVideos] = useState<VideoRow[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [mode, setMode] = useState<"file" | "youtube">("youtube");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [featured, setFeatured] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState("");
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

  const loadVideos = useCallback(async () => {
    const { data } = await supabase
      .from("videos")
      .select("id, title, storage_path, youtube_id, category, description, featured, sort_order, created_at")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    const rows = (data ?? []) as VideoRow[];
    setVideos(rows);
    const cats = new Set<string>();
    rows.forEach((r) => r.category && cats.add(r.category));
    setCategories((prev) => Array.from(new Set([...prev, ...cats])).sort((a, b) => a.localeCompare(b, "es")));
  }, []);

  useEffect(() => {
    const init = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        navigate("/auth");
        return;
      }
      const { data: roleData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", sessionData.session.user.id)
        .eq("role", "admin")
        .maybeSingle();
      setIsAdmin(!!roleData);
      setChecking(false);
      if (roleData) loadVideos();
    };
    init();
  }, [navigate, loadVideos]);

  const confirmNewCategory = () => {
    const val = newCategory.trim();
    if (!val) return;
    setCategories((prev) => Array.from(new Set([...prev, val])).sort((a, b) => a.localeCompare(b, "es")));
    setCategory(val);
    setNewCategory("");
    setAddingCategory(false);
  };

  const nextSortOrder = () =>
    videos.length ? Math.max(...videos.map((v) => v.sort_order)) + 1 : 1;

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
        });
        if (dbErr) throw dbErr;
        toast.success("Vídeo de YouTube añadido");
        setTitle("");
        setYoutubeUrl("");
        setDescription("");
        setFeatured(false);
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
      });
      if (dbErr) throw dbErr;
      toast.success("Vídeo subido correctamente");
      setTitle("");
      setFile(null);
      setDescription("");
      setFeatured(false);
      (document.getElementById("video-file") as HTMLInputElement).value = "";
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
    const { error } = await (async () => {
      const results = await Promise.all(
        videos.map((v) => supabase.from("videos").update({ sort_order: v.sort_order }).eq("id", v.id)),
      );
      return { error: results.find((r) => r.error)?.error ?? null };
    })();
    setSavingOrder(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setOrderDirty(false);
    toast.success("Orden actualizado");
  };

  const updateCategory = async (v: VideoRow, value: string) => {
    const cat = value || null;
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

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-24 text-center text-muted-foreground">Cargando...</div>
        <Footer />
      </div>
    );
  }

  const query = search.trim().toLowerCase();
  const filteredVideos = videos.filter(
    (v) =>
      (listFilter === "all" ||
        (listFilter === "__none__" ? !v.category : v.category === listFilter)) &&
      (!query || v.title.toLowerCase().includes(query)),
  );
  const canReorder = listFilter === "all" && !query;



  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-24 max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-display">Panel de vídeos</h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/admin/galeria")}
              className="text-sm text-primary hover:underline"
            >
              Gestionar galería
            </button>
            <button onClick={handleLogout} className="text-sm text-primary hover:underline">
              Cerrar sesión
            </button>
          </div>
        </div>


        {!isAdmin ? (
          <div className="bg-muted border border-border rounded-lg p-8">
            <p className="text-muted-foreground">
              Tu cuenta aún no tiene permisos de administrador. Contacta con el responsable del sitio para que te asigne el rol de administrador.
            </p>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-display mb-4">Subir nuevo vídeo</h2>
            <form onSubmit={handleUpload} className="space-y-5 bg-muted border border-border rounded-lg p-6 mb-12">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode("youtube")}
                  className={`flex-1 py-2 rounded font-medium text-sm transition-colors ${
                    mode === "youtube"
                      ? "bg-primary text-primary-foreground"
                      : "bg-background border border-border text-muted-foreground"
                  }`}
                >
                  Enlace de YouTube (galas grandes)
                </button>
                <button
                  type="button"
                  onClick={() => setMode("file")}
                  className={`flex-1 py-2 rounded font-medium text-sm transition-colors ${
                    mode === "file"
                      ? "bg-primary text-primary-foreground"
                      : "bg-background border border-border text-muted-foreground"
                  }`}
                >
                  Subir archivo (clips cortos)
                </button>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Título</label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-background border border-border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Categoría</label>
                {addingCategory ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCategory}
                      autoFocus
                      onChange={(e) => setNewCategory(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          confirmNewCategory();
                        }
                      }}
                      placeholder="Nombre de la nueva categoría"
                      className="flex-1 bg-background border border-border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={confirmNewCategory}
                      className="bg-primary text-primary-foreground px-4 rounded font-semibold"
                    >
                      Añadir
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddingCategory(false);
                        setNewCategory("");
                      }}
                      className="text-muted-foreground px-2 text-sm"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="flex-1 bg-background border border-border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="">Sin categoría</option>
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setAddingCategory(true)}
                      className="inline-flex items-center gap-1 bg-background border border-border rounded px-4 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Plus size={16} /> Nueva
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Descripción</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  maxLength={1000}
                  placeholder="Breve descripción del vídeo (se muestra en el destacado y en la ficha)"
                  className="w-full bg-background border border-border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
                <span className="text-sm font-medium">Marcar como destacado (aparece en la cabecera de A la Carta)</span>
              </label>


              {mode === "youtube" ? (
                <div>
                  <label className="block text-sm font-medium mb-2">Enlace o ID de YouTube</label>
                  <input
                    type="text"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full bg-background border border-border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Recomendado para galas completas (2-3 GB). Sube el vídeo a YouTube como{" "}
                    <strong>oculto/no listado</strong> y pega aquí el enlace. Sin límites de tamaño y
                    se ve en todos los navegadores.
                  </p>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium mb-2">Archivo de vídeo</label>
                  <input
                    id="video-file"
                    type="file"
                    accept="video/*"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-primary file:text-primary-foreground"
                  />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Solo para clips cortos (límite de tamaño de la plataforma). Usa <strong>MP4 con
                    códec H.264</strong>; los vídeos en H.265/HEVC no se ven en la mayoría de
                    navegadores (solo se oye el audio). Para galas completas, usa el enlace de YouTube.
                  </p>
                </div>
              )}
              <button
                type="submit"
                disabled={uploading}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                <Upload size={18} />
                {uploading
                  ? mode === "youtube"
                    ? "Guardando..."
                    : `Subiendo... ${progress}%`
                  : mode === "youtube"
                    ? "Añadir vídeo"
                    : "Subir vídeo"}
              </button>
              {uploading && (
                <div className="w-full h-2 bg-background rounded overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}
            </form>

            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <h2 className="text-2xl font-display">
                Vídeos publicados{" "}
                <span className="text-base text-muted-foreground font-sans">({videos.length})</span>
              </h2>
              {orderDirty && (
                <button
                  onClick={applyOrder}
                  disabled={savingOrder}
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
                >
                  <Save size={16} />
                  {savingOrder ? "Guardando..." : "Aplicar cambios"}
                </button>
              )}
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Arrastra los vídeos para cambiar el orden en el que aparecen en "A la Carta". Los cambios
              de orden solo se guardan al pulsar <strong>Aplicar cambios</strong>.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por título..."
                  className="w-full bg-muted border border-border rounded pl-9 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <select
                value={listFilter}
                onChange={(e) => setListFilter(e.target.value)}
                className="bg-muted border border-border rounded px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">Todas las categorías</option>
                <option value="__none__">Sin categoría</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {orderDirty && (
              <div className="flex items-center gap-2 text-sm text-primary bg-primary/10 border border-primary/30 rounded px-4 py-2 mb-4">
                <AlertTriangle size={16} />
                Has cambiado el orden. Pulsa "Aplicar cambios" para guardarlo.
              </div>
            )}
            {!canReorder && (
              <p className="text-xs text-muted-foreground mb-4">
                Quita la búsqueda y el filtro para poder reordenar los vídeos.
              </p>
            )}

            <div className="space-y-3">
              {filteredVideos.length === 0 && (
                <p className="text-muted-foreground">
                  {videos.length === 0 ? "Aún no hay vídeos." : "No hay vídeos que coincidan."}
                </p>
              )}
              {filteredVideos.map((v) => {
                const thumb = v.youtube_id
                  ? `https://i.ytimg.com/vi/${v.youtube_id}/hqdefault.jpg`
                  : null;
                return (
                  <div
                    key={v.id}
                    draggable={canReorder}
                    onDragStart={() => canReorder && setDragId(v.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => canReorder && handleDrop(v.id)}
                    className={`flex items-center gap-3 bg-muted border border-border rounded-lg p-3 transition-opacity ${
                      canReorder ? "cursor-move" : ""
                    } ${dragId === v.id ? "opacity-50" : ""}`}
                  >
                    {canReorder && (
                      <GripVertical size={18} className="text-muted-foreground shrink-0" />
                    )}
                    <div className="group relative shrink-0">
                      <div className="w-24 h-14 rounded overflow-hidden bg-background flex items-center justify-center">
                        {thumb ? (
                          <img src={thumb} alt={v.title} className="w-full h-full object-cover" />
                        ) : (
                          <FileVideo size={22} className="text-muted-foreground" />
                        )}
                      </div>
                      {thumb && (
                        <img
                          src={thumb}
                          alt=""
                          className="pointer-events-none absolute left-0 top-0 z-20 w-64 h-36 rounded-lg object-cover shadow-xl border border-border opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="font-medium truncate block">{v.title}</span>
                      <span
                        className={`inline-flex items-center gap-1 mt-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                          v.youtube_id
                            ? "bg-red-500/15 text-red-400"
                            : "bg-emerald-500/15 text-emerald-400"
                        }`}
                      >
                        {v.youtube_id ? <Youtube size={12} /> : <FileVideo size={12} />}
                        {v.youtube_id ? "YouTube" : "Archivo"}
                      </span>
                    </div>
                    <select
                      value={v.category ?? ""}
                      onChange={(e) => updateCategory(v, e.target.value)}
                      className="shrink-0 max-w-[9rem] bg-background border border-border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="">Sin categoría</option>
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => toggleFeatured(v)}
                      title={v.featured ? "Quitar de destacados" : "Marcar como destacado"}
                      className={`shrink-0 transition-colors ${
                        v.featured ? "text-primary" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Star size={18} className={v.featured ? "fill-current" : ""} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(v)}
                      title="Eliminar"
                      className="text-destructive hover:opacity-80 shrink-0"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="bg-muted border border-border rounded-lg p-6 max-w-md w-full">
            <div className="flex items-start gap-3 mb-4">
              <div className="shrink-0 w-10 h-10 rounded-full bg-destructive/15 flex items-center justify-center">
                <AlertTriangle size={20} className="text-destructive" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">¿Eliminar este vídeo?</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Vas a eliminar "{deleteTarget.title}". Esta acción no se puede deshacer.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded border border-border text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={16} /> Cancelar
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-destructive text-destructive-foreground font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                <Trash2 size={16} /> {deleting ? "Eliminando..." : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default Admin;
