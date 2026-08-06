import { useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarIcon, CalendarOff } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field } from "./AdminUI";
import { DEFAULT_EXPIRED_MESSAGE } from "@/hooks/useVideos";
import { cn } from "@/lib/utils";

export type ExpiredVisibility = "hidden" | "badge";

export interface AvailabilityValue {
  availableUntil: string | null;
  expiredMessage: string;
  expiredVisibility: ExpiredVisibility;
}

const toIsoDate = (date: Date) => format(date, "yyyy-MM-dd");

/* ------------------------------------------------------------------ */
/* Campos reutilizables (formulario de subida y diálogo de edición)   */
/* ------------------------------------------------------------------ */
export const AvailabilityFields = ({
  value,
  onChange,
}: {
  value: AvailabilityValue;
  onChange: (next: AvailabilityValue) => void;
}) => {
  const selected = value.availableUntil ? new Date(`${value.availableUntil}T12:00:00`) : undefined;

  return (
    <div className="space-y-5">
      <Field
        label="Fecha de disponibilidad hasta"
        hint="Opcional. Si se deja vacío, el vídeo está disponible indefinidamente."
      >
        <div className="flex flex-wrap gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className={cn("w-[240px] justify-start text-left font-normal", !selected && "text-muted-foreground")}
              >
                <CalendarIcon />
                {selected ? format(selected, "d 'de' MMMM yyyy", { locale: es }) : <span>Sin caducidad</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                locale={es}
                selected={selected}
                onSelect={(date) =>
                  onChange({ ...value, availableUntil: date ? toIsoDate(date) : null })
                }
                initialFocus
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
          {value.availableUntil && (
            <Button type="button" variant="ghost" onClick={() => onChange({ ...value, availableUntil: null })}>
              Quitar caducidad
            </Button>
          )}
        </div>
      </Field>

      <Field
        label="Mensaje personalizado de caducidad"
        hint={`Opcional. Si se deja vacío se usa: "${DEFAULT_EXPIRED_MESSAGE}"`}
      >
        <Textarea
          rows={2}
          maxLength={400}
          value={value.expiredMessage}
          placeholder={DEFAULT_EXPIRED_MESSAGE}
          onChange={(e) => onChange({ ...value, expiredMessage: e.target.value })}
        />
      </Field>

      <Field
        label="Al caducar, en el catálogo público"
        hint="Puedes cambiarlo en cualquier momento, antes o después de publicar."
      >
        <Select
          value={value.expiredVisibility}
          onValueChange={(v) => onChange({ ...value, expiredVisibility: v as ExpiredVisibility })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="hidden">Ocultarlo del grid (recomendado)</SelectItem>
            <SelectItem value="badge">Mostrarlo con aviso "Caducado" (no reproducible)</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Diálogo de edición de disponibilidad de un vídeo ya publicado      */
/* ------------------------------------------------------------------ */
export const AvailabilityDialog = ({
  open,
  onOpenChange,
  videoId,
  videoTitle,
  initial,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  videoId: string | null;
  videoTitle: string;
  initial: AvailabilityValue;
  onSaved: () => void;
}) => {
  const [value, setValue] = useState<AvailabilityValue>(initial);
  const [saving, setSaving] = useState(false);

  // Recarga los valores actuales cada vez que se abre el diálogo.
  const [lastId, setLastId] = useState<string | null>(null);
  if (open && videoId !== lastId) {
    setLastId(videoId);
    setValue(initial);
  }

  const handleSave = async () => {
    if (!videoId) return;
    setSaving(true);
    const { error } = await supabase
      .from("videos")
      .update({
        available_until: value.availableUntil,
        expired_message: value.expiredMessage.trim() || null,
        expired_visibility: value.expiredVisibility,
      })
      .eq("id", videoId);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Disponibilidad actualizada");
    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarOff size={18} className="text-primary" /> Disponibilidad
          </DialogTitle>
          <DialogDescription>{videoTitle}</DialogDescription>
        </DialogHeader>
        <AvailabilityFields value={value} onChange={setValue} />
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Guardando..." : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
