import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSiteSettings, useSaveSetting } from "@/hooks/useSiteSettings";
import { uploadSiteAsset, signSiteAsset } from "@/lib/siteAssets";
import { AdminPage, Panel, Field } from "./AdminUI";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/StateBlocks";
import { FileVideo, FileQuestion } from "lucide-react";

const AdminApariencia = () => {
  const { settings, loading } = useSiteSettings();
  const save = useSaveSetting();

  const [emptyVideos, setEmptyVideos] = useState("");
  const [emptyAlbums, setEmptyAlbums] = useState("");
  const [notFoundTitle, setNotFoundTitle] = useState("");
  const [notFoundText, setNotFoundText] = useState("");
  const [notFoundImagePath, setNotFoundImagePath] = useState<string | null>(null);
  const [notFoundPreview, setNotFoundPreview] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!loading) {
      setEmptyVideos(settings.appearance.emptyVideos);
      setEmptyAlbums(settings.appearance.emptyAlbums);
      setNotFoundTitle(settings.appearance.notFoundTitle);
      setNotFoundText(settings.appearance.notFoundText);
      setNotFoundImagePath(settings.appearance.notFoundImagePath);
      signSiteAsset(settings.appearance.notFoundImagePath).then(setNotFoundPreview);
      setDirty(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const markDirty = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setDirty(true);
  };

  const handleImage = async (file: File) => {
    try {
      const path = await uploadSiteAsset(file, "appearance");
      setNotFoundImagePath(path);
      setNotFoundPreview(await signSiteAsset(path));
      setDirty(true);
    } catch {
      toast.error("No se pudo subir la imagen");
    }
  };

  const handleSave = () => {
    save.mutate(
      {
        key: "appearance",
        value: { emptyVideos, emptyAlbums, notFoundTitle, notFoundText, notFoundImagePath },
      },
      {
        onSuccess: () => {
          toast.success("Cambios guardados");
          setDirty(false);
        },
        onError: () => toast.error("No se pudo guardar"),
      },
    );
  };

  return (
    <AdminPage
      title="Apariencia"
      description="Textos y estados que se muestran en la web pública."
      actions={
        <Button onClick={handleSave} disabled={save.isPending || !dirty}>
          {save.isPending ? "Guardando..." : dirty ? "Guardar cambios" : "Sin cambios"}
        </Button>
      }
    >
      <Panel title="Estados vacíos">
        <Field label="Mensaje sin vídeos">
          <Textarea rows={2} value={emptyVideos} onChange={(e) => markDirty(setEmptyVideos)(e.target.value)} />
        </Field>
        <EmptyState icon={FileVideo} title="Vista previa" description={emptyVideos} />

        <Field label="Mensaje sin álbumes">
          <Textarea rows={2} value={emptyAlbums} onChange={(e) => markDirty(setEmptyAlbums)(e.target.value)} />
        </Field>
        <EmptyState icon={FileVideo} title="Vista previa" description={emptyAlbums} />
      </Panel>

      <Panel title="Página 404">
        <Field label="Título">
          <Textarea rows={1} value={notFoundTitle} onChange={(e) => markDirty(setNotFoundTitle)(e.target.value)} />
        </Field>
        <Field label="Texto">
          <Textarea rows={2} value={notFoundText} onChange={(e) => markDirty(setNotFoundText)(e.target.value)} />
        </Field>
        <Field label="Imagen (opcional)">
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-lg bg-background-deep border border-border flex items-center justify-center overflow-hidden">
              {notFoundPreview && <img src={notFoundPreview} alt="" className="max-w-full max-h-full object-contain" />}
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => e.target.files?.[0] && handleImage(e.target.files[0])}
              className="text-small text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary file:text-primary-foreground file:font-museo file:font-bold"
            />
          </div>
        </Field>
        <EmptyState icon={FileQuestion} title={notFoundTitle} description={notFoundText} />
      </Panel>
    </AdminPage>
  );
};

export default AdminApariencia;
