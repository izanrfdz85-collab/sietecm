import { useEffect, useMemo, useState } from "react";
import type { ScheduleSlot } from "@/hooks/useSiteSettings";

/** Minutos desde las 00:00 en hora de Madrid (la parrilla es siempre horario local). */
const madridMinutes = (date = new Date()): number => {
  const parts = new Intl.DateTimeFormat("es-ES", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
};

const toMinutes = (time: string): number | null => {
  const match = /^(\d{1,2}):(\d{2})/.exec(time.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

export type SlotState = "past" | "now" | "upcoming";
export interface TimedSlot extends ScheduleSlot {
  state: SlotState;
}

/**
 * Cruza la parrilla del día con la hora actual para saber qué se emite ahora y qué viene después.
 * Se actualiza solo cada 30 segundos.
 */
export const useNowPlaying = (schedule: ScheduleSlot[]) => {
  const [now, setNow] = useState(() => madridMinutes());

  useEffect(() => {
    const id = setInterval(() => setNow(madridMinutes()), 30_000);
    return () => clearInterval(id);
  }, []);

  return useMemo(() => {
    const sorted = schedule
      .map((slot) => ({ slot, min: toMinutes(slot.time) }))
      .filter((x): x is { slot: ScheduleSlot; min: number } => x.min !== null)
      .sort((a, b) => a.min - b.min);

    /* Antes del primer pase del día sigue "en antena" el último de la parrilla */
    let current = -1;
    sorted.forEach((x, i) => {
      if (x.min <= now) current = i;
    });
    if (current === -1 && sorted.length > 0) current = sorted.length - 1;

    const slots: TimedSlot[] = sorted.map((x, i) => ({
      ...x.slot,
      state:
        i === current
          ? "now"
          : sorted[current] && x.min < now && i < current
            ? "past"
            : x.min > now
              ? "upcoming"
              : "past",
    }));

    return {
      slots,
      current: slots.find((s) => s.state === "now") ?? null,
      upcoming: slots.filter((s) => s.state === "upcoming"),
    };
  }, [schedule, now]);
};
