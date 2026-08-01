import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useCategories, slugify, Category } from "@/hooks/useCategories";
import { AdminPage, Panel, Field, ConfirmDialog } from "./AdminUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/StateBlocks";
import { Plus, Trash2, Tags, ArrowUp, ArrowDown, Check, X, Pencil } from "lucide-react";

const AdminCategorias = () => {
  const { categories, loading, invalidate } = useCategories();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCounts = async () => {
    const { data } = await supabase.from("videos").select("category");
    const map: Record<string, number> = {};
    (data ?? []).forEach((v) => {
      if (v.category) map[v.category] = (map[v.category] ?? 0) + 1;
    });
    setCounts(map);
  };

  useEffect(() => {
    loadCounts();
  }, [categories]);

  const create = async () => {
    const name = newName.trim();
    if (!name) return;
    setCreating(true);
    const { error } = await supabase
      .from("categories")
      .insert({ name, slug: slugify(name), sort_order: categories.length });
    setCreating(false);
    if (error) {
      toast.error("No se pudo crear la categoría");
      return;
    }
    toast.success("Categoría creada");
    setNewName("");
    invalidate();
  };

  const startEdit = (c: Category) => {
    setEditingId(c.id);
    setEditValue(c.name);
  };

  const saveEdit = async (c: Category) => {
    const name = editValue.trim();
    if (!name || name === c.name) {
      setEditingId(null);
      return;
    }
    setSaving(true);
    const { error: catErr } = await supabase
      .from("categories")
      .update({ name, slug: slugify(name) })
      .eq("id", c.id);
    if (catErr) {
      setSaving(false);
      toast.error("No se pudo renombrar la categoría");
      return;
    }
    await supabase.from("videos").update({ category: name }).eq("category", c.name);
    setSaving(false);
    setEditingId(null);
    toast.success("Categoría renombrada");
    invalidate();
  };

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= categories.length) return;
    const a = categories[index];
    const b = categories[target];
    await Promise.all([
      supabase.from("categories").update({ sort_order: b.sortOrder }).eq("id", a.id),
      supabase.from("categories").update({ sort_order: a.sortOrder }).eq("id", b.id),
    ]);
    invalidate();
  };

  const doDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await supabase.from("videos").update({ category: null }).eq("category", deleteTarget.name);
    const { error } = await supabase.from("categories").delete().eq("id", deleteTarget.id);
    setDeleting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Categoría eliminada");
    setDeleteTarget(null);
    invalidate();
  };

  return (
    <AdminPage title="Categorías" description="Organiza las categorías usadas para clasificar los vídeos.">
      <Panel title="Nueva categoría">
        <div className="flex gap-2">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nombre de la categoría"
            onKeyDown={(e) => e.key === "Enter" && create()}
          />
          <Button onClick={create} disabled={creating || !newName.trim()}>
            <Plus size={16} /> Crear
          </Button>
        </div>
      </Panel>

      {loading ? (
        <p className="text-muted-foreground text-small">Cargando…</p>
      ) : categories.length === 0 ? (
        <EmptyState icon={Tags} title="Todavía no hay categorías" description="Crea la primera con el formulario de arriba." />
      ) : (
        <div className="space-y-3">
          {categories.map((c, i) => (
            <div key={c.id} className="flex items-center gap-3 surface p-3">
              {editingId === c.id ? (
                <>
                  <Input
                    autoFocus
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && saveEdit(c)}
                    className="flex-1"
                  />
                  <button onClick={() => saveEdit(c)} disabled={saving} className="text-primary p-1">
                    <Check size={18} />
                  </button>
                  <button onClick={() => setEditingId(null)} className="text-muted-foreground p-1">
                    <X size={18} />
                  </button>
                </>
              ) : (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{c.name}</p>
                    <p className="text-meta text-muted-foreground">{counts[c.name] ?? 0} vídeos</p>
                  </div>
                  <button onClick={() => move(i, -1)} className="text-muted-foreground hover:text-foreground p-1">
                    <ArrowUp size={16} />
                  </button>
                  <button onClick={() => move(i, 1)} className="text-muted-foreground hover:text-foreground p-1">
                    <ArrowDown size={16} />
                  </button>
                  <button onClick={() => startEdit(c)} className="text-muted-foreground hover:text-foreground p-1">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => setDeleteTarget(c)} className="text-destructive hover:opacity-80 p-1">
                    <Trash2 size={16} />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Eliminar categoría"
        description={
          deleteTarget && (counts[deleteTarget.name] ?? 0) > 0
            ? `"${deleteTarget.name}" se usa en ${counts[deleteTarget.name]} vídeo(s). Esos vídeos se quedarán sin categoría.`
            : `¿Seguro que quieres eliminar "${deleteTarget?.name}"?`
        }
        confirmLabel={deleting ? "Eliminando..." : "Eliminar"}
        destructive
        loading={deleting}
        onConfirm={doDelete}
      />
    </AdminPage>
  );
};

export default AdminCategorias;
