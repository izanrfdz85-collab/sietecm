import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSiteSettings, useSaveSetting, ScheduleSlot } from "@/hooks/useSiteSettings";
import { AdminPage, Panel, Field } from "./AdminUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";

const AdminDirecto = () => {
  const { settings, loading } = useSiteSettings();
  const save = useSaveSetting();
  const [isLive, setIsLive] = useState(false);
  const [embedUrl, setEmbedUrl] = useState("");
  const [hlsUrl, setHlsUrl] = useState("");
  const [offlineMessage, setOfflineMessage] = useState("");
  const [schedule, setSchedule] = useState<ScheduleSlot[]>([]);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!loading) {
      setIsLive(settings.live.isLive);
      setEmbedUrl(settings.live.embedUrl);
      setHlsUrl(settings.live.hlsUrl ?? "");
      setOfflineMessage(settings.live.offlineMessage);
      setSchedule(settings.live.schedule);
      setDirty(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const markDirty = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setDirty(true);
  };

  const updateSlot = (i: number, patch: Partial<ScheduleSlot>) => {
    setSchedule((prev) => prev.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
    setDirty(true);
  };

  const addSlot = () => {
    setSchedule((prev) => [...prev, { time: "", title: "", category: "" }]);
    setDirty(true);
  };

  const removeSlot = (i: number) => {
    setSchedule((prev) => prev.filter((_, idx) => idx !== i));
    setDirty(true);
  };

  const moveSlot = (i: number, dir: -1 | 1) => {
    setSchedule((prev) => {
      const target = i + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[i], copy[target]] = [copy[target], copy[i]];
      return copy;
    });
    setDirty(true);
  };

  const handleSave = () => {
    save.mutate(
      { key: "live", value: { isLive, embedUrl, hlsUrl: hlsUrl.trim(), offlineMessage, schedule } },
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
      title="En Directo"
      description="Controla la emisión en directo y la programación mostrada cuando no hay emisión."
      actions={
        <Button onClick={handleSave} disabled={save.isPending || !dirty}>
          {save.isPending ? "Guardando..." : dirty ? "Guardar cambios" : "Sin cambios"}
        </Button>
      }
    >
      <Panel title="Estado de la emisión">
        <label className="flex items-center gap-3 cursor-pointer select-none">
          <Switch checked={isLive} onCheckedChange={markDirty(setIsLive)} />
          <span className="font-medium">EN DIRECTO activo</span>
          {isLive && <span className="badge-live">● EN DIRECTO</span>}
        </label>

        <Field
          label="Dirección HLS (reproductor propio)"
          hint="Opcional. Si pegas aquí una dirección .m3u8, el directo se verá en el reproductor de la web, con su diseño, en lugar del de Twitch, Kick o YouTube."
        >
          <Input value={hlsUrl} onChange={(e) => markDirty(setHlsUrl)(e.target.value)} placeholder="https://.../directo.m3u8" />
        </Field>

        <Field
          label="URL del reproductor embebido"
          hint="Se usa cuando no hay dirección HLS. Acepta Twitch, Kick (https://player.kick.com/tu-canal) o YouTube."
        >
          <Input value={embedUrl} onChange={(e) => markDirty(setEmbedUrl)(e.target.value)} placeholder="https://player.kick.com/tu-canal" />
        </Field>

        {embedUrl && !hlsUrl.trim() && (
          <div className="aspect-video media-frame overflow-hidden">
            <iframe src={embedUrl} title="Vista previa del directo" className="w-full h-full" allowFullScreen />
          </div>
        )}
      </Panel>

      <Panel title="Cuando no hay emisión">
        <Field label="Mensaje sin directo">
          <Textarea rows={2} value={offlineMessage} onChange={(e) => markDirty(setOfflineMessage)(e.target.value)} />
        </Field>

        <div className="space-y-3">
          <label className="label-museo text-muted-foreground block">Próximas emisiones</label>
          {schedule.map((slot, i) => (
            <div key={i} className="flex flex-col sm:flex-row gap-2 sm:items-center surface p-3">
              <Input
                value={slot.time}
                onChange={(e) => updateSlot(i, { time: e.target.value })}
                placeholder="Hora"
                className="sm:w-28"
              />
              <Input
                value={slot.title}
                onChange={(e) => updateSlot(i, { title: e.target.value })}
                placeholder="Título"
                className="flex-1"
              />
              <Input
                value={slot.category}
                onChange={(e) => updateSlot(i, { category: e.target.value })}
                placeholder="Categoría"
                className="sm:w-40"
              />
              <div className="flex gap-1 justify-end">
                <button onClick={() => moveSlot(i, -1)} className="text-muted-foreground hover:text-foreground p-1">
                  <ArrowUp size={16} />
                </button>
                <button onClick={() => moveSlot(i, 1)} className="text-muted-foreground hover:text-foreground p-1">
                  <ArrowDown size={16} />
                </button>
                <button onClick={() => removeSlot(i)} className="text-destructive hover:opacity-80 p-1">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          <Button variant="outline" onClick={addSlot}>
            <Plus size={16} /> Añadir fila
          </Button>
        </div>
      </Panel>
    </AdminPage>
  );
};

export default AdminDirecto;
