import heroBg from "@/assets/hero-bg.jpg";
import { Play } from "lucide-react";

const HeroSection = () => {
  return (
    <section className="relative h-[85vh] min-h-[600px] flex items-end overflow-hidden">
      <img
        src={heroBg}
        alt="Programa destacado"
        width={1920}
        height={1080}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />

      <div className="relative container mx-auto px-4 pb-20 animate-fade-in-up">
        <span className="inline-block bg-primary text-primary-foreground text-xs font-bold uppercase tracking-widest px-3 py-1 rounded mb-4">
          Estreno
        </span>
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-display leading-none mb-4">
          SOMBRAS<br />EN LA CIUDAD
        </h1>
        <p className="text-muted-foreground max-w-lg text-lg mb-6">
          Un detective enfrentará sus propios demonios mientras investiga una serie de crímenes que sacuden la ciudad. Nueva temporada, todos los jueves a las 22:00h.
        </p>
        <div className="flex gap-4">
          <button className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded font-semibold hover:bg-primary/90 transition-colors">
            <Play size={18} /> Ver ahora
          </button>
          <button className="border border-border text-foreground px-6 py-3 rounded font-semibold hover:bg-muted transition-colors">
            Más info
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
