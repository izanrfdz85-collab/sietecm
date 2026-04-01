import { Clock } from "lucide-react";

const schedule = [
  { time: "06:00", title: "EMISIÓN EN PRUEBAS", category: "Emisión en pruebas", live: false },
  { time: "09:00", title: "EMISIÓN EN PRUEBAS", category: "Emisión en pruebas", live: false },
  { time: "12:00", title: "EMISIÓN EN PRUEBAS", category: "Emisión en pruebas", live: false },
  { time: "14:00", title: "EMISIÓN EN PRUEBAS", category: "Emisión en pruebas", live: false },
  { time: "16:00", title: "EMISIÓN EN PRUEBAS", category: "Emisión en pruebas", live: false },
  { time: "19:00", title: "EMISIÓN EN PRUEBAS", category: "Emisión en pruebas", live: false },
  { time: "21:00", title: "EMISIÓN EN PRUEBAS", category: "Emisión en pruebas", live: false },
  { time: "23:00", title: "EMISIÓN EN PRUEBAS", category: "Emisión en pruebas", live: false },
];

const ProgramSchedule = () => {
  return (
    <section id="programacion" className="bg-card py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-4xl md:text-5xl font-display">PROGRAMACIÓN DE HOY</h2>
          <div className="hidden md:flex items-center gap-2 text-muted-foreground">
            <Clock size={16} />
            <span className="text-sm">Horario local</span>
          </div>
        </div>

        <div className="space-y-1">
          {schedule.map((item) => (
            <div
              key={item.time}
              className="flex items-center gap-4 md:gap-8 p-4 rounded-lg hover:bg-muted/50 transition-colors group cursor-pointer"
            >
              <span className="font-display text-2xl text-muted-foreground w-16 shrink-0">
                {item.time}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3">
                  <h3 className="font-semibold truncate group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  {item.live && (
                    <span className="shrink-0 flex items-center gap-1.5 bg-primary/20 text-primary text-xs font-bold px-2 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                      EN VIVO
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{item.category}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProgramSchedule;
