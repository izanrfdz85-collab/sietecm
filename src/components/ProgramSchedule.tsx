import { Clock } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/StateBlocks";
import { useSiteSettings, type ScheduleSlot } from "@/hooks/useSiteSettings";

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

const ProgramSchedule = () => {
  const { settings } = useSiteSettings();
  const schedule = settings.live.schedule.length > 0 ? settings.live.schedule : FALLBACK;

  return (
    <section id="programacion" className="section-pad">
      <div className="shell">
        <SectionHeading
          eyebrow="Parrilla"
          title="PROGRAMACIÓN DE HOY"
          action={
            <span className="hidden items-center gap-2 text-small text-muted-foreground md:flex">
              <Clock size={16} /> Horario local
            </span>
          }
        />

        <div className="surface divide-y divide-border overflow-hidden rounded-[1.5rem]">
          {schedule.map((item, i) => (
            <Reveal key={`${item.time}-${i}`} delay={i * 30}>
              <div className="group flex items-center gap-4 px-4 py-4 transition-all duration-200 ease-brand hover:translate-x-1 hover:bg-primary/8 md:gap-8 md:px-6">
                <span className="brand-title w-20 shrink-0 text-h3 text-muted-foreground transition-colors duration-200 group-hover:text-primary">
                  {item.time}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-h4 transition-colors duration-200 group-hover:text-primary">
                    {item.title}
                  </h3>
                  {item.category && (
                    <p className="text-small text-muted-foreground">{item.category}</p>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProgramSchedule;
