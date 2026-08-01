import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AdminPage, Panel, Field, ConfirmDialog } from "./AdminUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/StateBlocks";
import {
  ArrowLeft,
  Trash2,
  Plus,
  Star,
  Upload,
  GripVertical,
  Save,
  Images,
} from "lucide-react";

interface AlbumRow {
  id: string;
  title: string;
  description: string | null;
  event_date: string | null;
  cover_path: string | null;
  sort_order: number;
}

interface ImageRow {
  id: string;
  storage_path: string;
  sort_order: number;
  url?: string | null;
}

const SIGN_TTL = 60 * 60 * 6;

function compressImage(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const MAX = 2000;
      let { width, height } = img;
      if (width > MAX || height > MAX) {
        if (width >= height) {
          height = Math.round((height * MAX) / width);
          width = MAX;
        } else {
          width = Math.round((width * MAX) / height);
          height = MAX;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("no ctx"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          if (blob) resolve({ blob, width, height });
          else reject(new Error("no blob"));
        },
        "image/jpeg",
        0.82,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("bad image"));
    };
    img.src = url;
  });
}

const AdminGaleriaPage = () => {
  const [albums, setAlbums] = useState<AlbumRow[]>([]);
  const [covers, setCovers] = useState<Record<string, string>>({});
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<AlbumRow | null>(null);
  const [images, setImages] = useState<ImageRow[]>([]);

  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState("");
  const [creating, setCreating] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadTotal, setUploadTotal] = useState(0);
  const [uploadDone, setUploadDone] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const [dragId, setDragId] = useState<string | null>(null);
  const [orderDirty, setOrderDirty] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);

  const [deleteAlbum, setDeleteAlbum] = useState<AlbumRow | null>(null);
  const [deleteImage, setDeleteImage] = useState<ImageRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAlbums = useCallback(async () => {
    const { data } = await supabase
      .from("albums")
      .select("id, title, description, event_date, cover_path, sort_order")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    const rows = (data ?? []) as AlbumRow[];
    setAlbums(rows);

    const { data: imgs } = await supabase.from("gallery_images").select("album_id, storage_path, sort_order");
    const cnt: Record<string, number> = {};
    const first: Record<string, string> = {};
    (imgs ?? [])
      .slice()
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .forEach((i) => {
        cnt[i.album_id] = (cnt[i.album_id] ?? 0) + 1;
        if (!first[i.album_id]) first[i.album_id] = i.storage_path;
      });
    setCounts(cnt);

    const paths = rows.map((r) => r.cover_path || first[r.id]).filter(Boolean) as string[];
    if (paths.length) {
      const { data: signed } = await supabase.storage.from("gallery").createSignedUrls(paths, SIGN_TTL);
      const map: Record<string, string> = {};
      signed?.forEach((s) => s.path && s.signedUrl && (map[s.path] = s.signedUrl));
      const byAlbum: Record<string, string> = {};
      rows.forEach((r) => {
        const cp = r.cover_path || first[r.id];
        if (cp && map[cp]) byAlbum[r.id] = map[cp];
      });
      setCovers(byAlbum);
    }
  }, []);

  const loadImages = useCallback(async (albumId: string) => {
    const { data } = await supabase
      .from("gallery_images")
      .select("id, storage_path, sort_order")
      .eq("album_id", albumId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    const rows = (data ?? []) as ImageRow[];
    const paths = rows.map((r) => r.storage_path);
    let map: Record<string, string> = {};
    if (paths.length) {
      const { data: signed } = await supabase.storage.from("gallery").createSignedUrls(paths, SIGN_TTL);
      signed?.forEach((s) => s.path && s.signedUrl && (map[s.path] = s.signedUrl));
    }
    setImages(rows.map((r) => ({ ...r, url: map[r.storage_path] ?? null })));
    setOrderDirty(false);
  }, []);

  useEffect(() => {
    loadAlbums();
  }, [loadAlbums]);

  const openAlbum = async (album: AlbumRow) => {
    setSelected(album);
    setImages([]);
    await loadImages(album.id);
  };

  const createAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    const { data: sessionData } = await supabase.auth.getSession();
    const { error } = await supabase.from("albums").insert({
      title: newTitle.trim(),
      event_date: newDate || null,
      sort_order: albums.length,
      created_by: sessionData.session?.user.id ?? null,
    });
    setCreating(false);
    if (error) {
      toast.error("No se pudo crear el álbum");
      return;
    }
    setNewTitle("");
    setNewDate("");
    toast.success("Álbum creado");
    loadAlbums();
  };

  const handleFiles = async (fileList: FileList | File[]) => {
    if (!selected) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return;
    setUploading(true);
    setUploadTotal(files.length);
    setUploadDone(0);
    const { data: sessionData } = await supabase.auth.getSession();
    const uid = sessionData.session?.user.id ?? null;
    let baseOrder = images.length;
    let ok = 0;

    for (let i = 0; i < files.length; i++) {
      try {
        const { blob, width, height } = await compressImage(files[i]);
        const path = `${selected.id}/${crypto.randomUUID()}.jpg`;
        const { error: upErr } = await supabase.storage
          .from("gallery")
          .upload(path, blob, { contentType: "image/jpeg", cacheControl: "3600" });
        if (upErr) throw upErr;
        const { error: dbErr } = await supabase.from("gallery_images").insert({
          album_id: selected.id,
          storage_path: path,
          width,
          height,
          sort_order: baseOrder + i,
          created_by: uid,
        });
        if (dbErr) throw dbErr;
        ok++;
      } catch {
        // continue with next file
      }
      setUploadDone(i + 1);
    }

    setUploading(false);
    if (ok > 0) toast.success(`${ok} ${ok === 1 ? "foto subida" : "fotos subidas"}`);
    else toast.error("No se pudo subir ninguna foto");
    await loadImages(selected.id);
    loadAlbums();
  };

  const onDragStart = (id: string) => setDragId(id);
  const onDrop = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    setImages((prev) => {
      const arr = [...prev];
      const from = arr.findIndex((i) => i.id === dragId);
      const to = arr.findIndex((i) => i.id === targetId);
      if (from < 0 || to < 0) return prev;
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      return arr;
    });
    setOrderDirty(true);
    setDragId(null);
  };

  const applyOrder = async () => {
    setSavingOrder(true);
    for (let i = 0; i < images.length; i++) {
      await supabase.from("gallery_images").update({ sort_order: i }).eq("id", images[i].id);
    }
    setSavingOrder(false);
    setOrderDirty(false);
    toast.success("Orden actualizado");
  };

  const setCover = async (img: ImageRow) => {
    if (!selected) return;
    await supabase.from("albums").update({ cover_path: img.storage_path }).eq("id", selected.id);
    setSelected({ ...selected, cover_path: img.storage_path });
    toast.success("Portada actualizada");
    loadAlbums();
  };

  const doDeleteImage = async () => {
    if (!deleteImage) return;
    setDeleting(true);
    await supabase.storage.from("gallery").remove([deleteImage.storage_path]);
    await supabase.from("gallery_images").delete().eq("id", deleteImage.id);
    setDeleting(false);
    setDeleteImage(null);
    toast.success("Foto eliminada");
    if (selected) {
      await loadImages(selected.id);
      loadAlbums();
    }
  };

  const doDeleteAlbum = async () => {
    if (!deleteAlbum) return;
    setDeleting(true);
    const { data: imgs } = await supabase
      .from("gallery_images")
      .select("storage_path")
      .eq("album_id", deleteAlbum.id);
    const paths = (imgs ?? []).map((i) => i.storage_path);
    if (paths.length) await supabase.storage.from("gallery").remove(paths);
    await supabase.from("albums").delete().eq("id", deleteAlbum.id);
    setDeleting(false);
    const wasSelected = selected?.id === deleteAlbum.id;
    setDeleteAlbum(null);
    toast.success("Álbum eliminado");
    if (wasSelected) setSelected(null);
    loadAlbums();
  };

  if (!selected) {
    return (
      <AdminPage title="Galería" description="Crea álbumes y gestiona las fotos publicadas.">
        <Panel title="Crear nuevo álbum">
          <form onSubmit={createAlbum} className="space-y-4">
            <Field label="Título">
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ej. Concurso de Charangas 2026"
              />
            </Field>
            <Field label="Fecha del evento">
              <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
            </Field>
            <Button type="submit" disabled={creating || !newTitle.trim()}>
              <Plus size={18} /> Crear álbum
            </Button>
          </form>
        </Panel>

        <div className="space-y-4">
          <h2 className="text-h3">Álbumes ({albums.length})</h2>
          {albums.length === 0 ? (
            <EmptyState icon={Images} title="Todavía no hay álbumes" description="Crea el primero con el formulario de arriba." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {albums.map((a) => (
                <div key={a.id} className="flex gap-3 surface p-3">
                  <div className="w-24 h-20 rounded-media overflow-hidden bg-background-deep flex-shrink-0 flex items-center justify-center">
                    {covers[a.id] ? (
                      <img src={covers[a.id]} alt={a.title} className="w-full h-full object-cover" />
                    ) : (
                      <Images size={24} className="text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{a.title}</h3>
                    <p className="text-meta text-muted-foreground">{counts[a.id] ?? 0} fotos</p>
                    <div className="flex gap-4 mt-2">
                      <button onClick={() => openAlbum(a)} className="text-small text-primary hover:underline">
                        Gestionar
                      </button>
                      <button
                        onClick={() => setDeleteAlbum(a)}
                        className="text-small text-destructive hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 size={14} /> Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <ConfirmDialog
          open={!!deleteAlbum}
          onOpenChange={(o) => !o && setDeleteAlbum(null)}
          title="Eliminar álbum"
          description={`¿Seguro que quieres eliminar "${deleteAlbum?.title}" y todas sus fotos? Esta acción no se puede deshacer.`}
          confirmLabel={deleting ? "Eliminando..." : "Eliminar"}
          destructive
          loading={deleting}
          onConfirm={doDeleteAlbum}
        />
      </AdminPage>
    );
  }

  return (
    <AdminPage
      title={selected.title}
      actions={
        <>
          {orderDirty && (
            <Button onClick={applyOrder} disabled={savingOrder}>
              <Save size={16} /> {savingOrder ? "Guardando..." : "Aplicar cambios"}
            </Button>
          )}
          <Button variant="destructive" onClick={() => setDeleteAlbum(selected)}>
            <Trash2 size={16} /> Eliminar álbum
          </Button>
        </>
      }
    >
      <button
        onClick={() => setSelected(null)}
        className="inline-flex items-center gap-2 text-small text-muted-foreground hover:text-primary transition-colors duration-200 ease-brand"
      >
        <ArrowLeft size={16} /> Todos los álbumes
      </button>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInput.current?.click()}
        className={`border-2 border-dashed rounded-media p-8 text-center cursor-pointer transition-colors duration-200 ease-brand ${
          dragOver ? "border-primary bg-primary/5" : "border-border surface"
        }`}
      >
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        <Upload size={32} className="mx-auto text-muted-foreground mb-2" />
        <p className="font-medium">Arrastra las fotos aquí o haz clic para seleccionar</p>
        <p className="text-small text-muted-foreground mt-1">Puedes subir muchas a la vez. Se optimizan automáticamente.</p>
      </div>

      {uploading && (
        <div>
          <div className="flex justify-between text-small mb-1">
            <span>Subiendo {uploadDone} de {uploadTotal}…</span>
            <span>{Math.round((uploadDone / uploadTotal) * 100)}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary transition-all" style={{ width: `${(uploadDone / uploadTotal) * 100}%` }} />
          </div>
        </div>
      )}

      {orderDirty && (
        <div className="flex items-center justify-between bg-primary/10 border border-primary/30 rounded-lg px-4 py-3">
          <span className="text-small">Has cambiado el orden de las fotos.</span>
        </div>
      )}

      <p className="text-small text-muted-foreground">{images.length} fotos · arrastra para reordenar</p>

      {images.length === 0 ? (
        <EmptyState icon={Images} title="Este álbum todavía no tiene fotos" description="Sube fotos con la zona de arriba." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {images.map((img) => {
            const isCover = selected.cover_path === img.storage_path;
            return (
              <div
                key={img.id}
                draggable
                onDragStart={() => onDragStart(img.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDrop(img.id)}
                className="relative group rounded-media overflow-hidden bg-background-deep aspect-square border border-border"
              >
                {img.url && <img src={img.url} alt="" className="w-full h-full object-cover" />}
                <div className="absolute inset-0 bg-background-deep/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ease-brand" />
                <GripVertical size={16} className="absolute top-1 left-1 text-foreground opacity-0 group-hover:opacity-100 cursor-grab" />
                <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100">
                  <button
                    onClick={() => setCover(img)}
                    title="Marcar como portada"
                    className="w-7 h-7 rounded-full bg-background-deep/70 text-foreground flex items-center justify-center hover:bg-primary transition-colors duration-200 ease-brand"
                  >
                    <Star size={14} className={isCover ? "fill-primary text-primary" : ""} />
                  </button>
                  <button
                    onClick={() => setDeleteImage(img)}
                    title="Eliminar"
                    className="w-7 h-7 rounded-full bg-background-deep/70 text-foreground flex items-center justify-center hover:bg-destructive transition-colors duration-200 ease-brand"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                {isCover && <span className="badge-cat-brand absolute bottom-1 left-1">Portada</span>}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteAlbum}
        onOpenChange={(o) => !o && setDeleteAlbum(null)}
        title="Eliminar álbum"
        description={`¿Seguro que quieres eliminar "${deleteAlbum?.title}" y todas sus fotos? Esta acción no se puede deshacer.`}
        confirmLabel={deleting ? "Eliminando..." : "Eliminar"}
        destructive
        loading={deleting}
        onConfirm={doDeleteAlbum}
      />
      <ConfirmDialog
        open={!!deleteImage}
        onOpenChange={(o) => !o && setDeleteImage(null)}
        title="Eliminar foto"
        description="¿Seguro que quieres eliminar esta foto? Esta acción no se puede deshacer."
        confirmLabel={deleting ? "Eliminando..." : "Eliminar"}
        destructive
        loading={deleting}
        onConfirm={doDeleteImage}
      />
    </AdminPage>
  );
};

export default AdminGaleriaPage;
