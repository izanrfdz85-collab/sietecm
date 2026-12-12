import { Clock } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/StateBlocks";
import { useSiteSettings, type ScheduleSlot } from "@/hooks/useSiteSettings";
import { useNowPlaying } from "@/hooks/useNowPlaying";
import { cn } from "@/lib/utils";

const FALLBACK: ScheduleSlot[] = [
  "06:00",
  "09:00",
  "12:00",
  "14:00",
  "16:00",
  "19:00",
  "21:00",
  "23:00",
].map((time) => ({ time, title: "EMISIÓN EN PRUEBAS", category: "Emisión en pruebas" }));

const today = new Intl.DateTimeFormat("es-ES", {
  timeZone: "Europe/Madrid",
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(new Date());

const ProgramSchedule = () => {
  const { settings } = useSiteSettings();
  const source = settings.live.schedule.length > 0 ? settings.live.schedule : FALLBACK;
  const { slots } = useNowPlaying(source);
  /* Si ninguna hora es válida se muestra la parrilla tal cual, sin estados */
  const rows = slots.length > 0 ? slots : source.map((s) => ({ ...s, state: "upcoming" as const }));

  return (
    <section id="programacion" className="section-pad">
      <div className="shell">
        <SectionHeading
          eyebrow="Parrilla"
          title="Programación de hoy"
          action={
            <span className="hidden items-center gap-2 text-small capitalize text-muted-foreground md:flex">
              <Clock size={16} /> {today} · horario local
            </span>
          }
        />

        <div className="surface divide-y divide-border overflow-hidden">
          {rows.map((item, i) => {
            const isNow = item.state === "now";
            const isPast = item.state === "past";
            return (
              <Reveal key={`${item.time}-${i}`} delay={i * 30}>
                <div
                  aria-current={isNow ? "true" : undefined}
                  className={cn(
                    "group relative flex items-center gap-4 px-4 py-4 transition-colors duration-200 ease-brand md:gap-8 md:px-6",
                    isNow ? "bg-primary/10" : "hover:bg-primary/5",
                    isPast && "opacity-55",
                  )}
                >
                  {isNow && <span className="absolute inset-y-0 left-0 w-1 bg-primary" aria-hidden="true" />}
                  <span
                    className={cn(
                      "w-16 shrink-0 text-h4 font-semibold tabular-nums transition-colors duration-200 md:w-20 md:text-h3",
                      isNow ? "text-primary" : "text-muted-foreground group-hover:text-primary",
                    )}
                  >
                    {item.time}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-h4 font-semibold">{item.title}</h3>
                    {item.category && <p className="text-small text-muted-foreground">{item.category}</p>}
                  </div>
                  {isNow && (
                    <span className="badge-live shrink-0">
                      <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-destructive" />
                      Ahora
                    </span>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProgramSchedule;
