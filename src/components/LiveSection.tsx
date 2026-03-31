import { Radio } from "lucide-react";

const LiveSection = () => {
  return (
    <section id="envivo" className="bg-card py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-3 mb-8">
          <h2 className="text-4xl md:text-5xl font-display">EN VIVO</h2>
          <span className="flex items-center gap-1.5 bg-destructive/20 text-destructive text-sm font-bold px-3 py-1 rounded-full animate-pulse">
            <span className="w-2 h-2 bg-destructive rounded-full" />
            DIRECTO
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Video player placeholder */}
          <div className="lg:col-span-2 relative rounded-lg overflow-hidden bg-background aspect-video flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-background" />
            <div className="relative text-center">
              <Radio className="w-16 h-16 text-primary mx-auto mb-4 animate-pulse" />
              <p className="font-display text-3xl md:text-4xl mb-2">BUENOS DÍAS CUENCASTV</p>
              <p className="text-muted-foreground">Emisión en directo · Lunes a Viernes 06:00 - 09:00</p>
              <button className="mt-6 bg-primary text-primary-foreground px-8 py-3 rounded font-semibold hover:bg-primary/90 transition-colors">
                Ver emisión en directo
              </button>
            </div>
          </div>

          {/* Upcoming live shows */}
          <div className="space-y-4">
            <h3 className="font-display text-xl text-muted-foreground mb-2">PRÓXIMAS EMISIONES</h3>
            {[
              { time: "12:00", title: "Noticias del Mediodía", status: "Hoy" },
              { time: "19:00", title: "CuencasTV Noticias", status: "Hoy" },
              { time: "21:00", title: "Debate Abierto", status: "Hoy" },
              { time: "10:00", title: "Fútbol en Directo", status: "Mañana" },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-center gap-4 p-4 rounded-lg bg-background hover:bg-muted/50 transition-colors cursor-pointer"
              >
                <span className="font-display text-xl text-muted-foreground w-14 shrink-0">
                  {item.time}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LiveSection;
