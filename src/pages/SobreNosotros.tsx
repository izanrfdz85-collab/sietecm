import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const SobreNosotros = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-24 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-display mb-6">Sobre nosotros</h1>
        <div className="space-y-6 text-muted-foreground text-lg leading-relaxed">
          <p>
            <strong className="text-foreground">CuencasTV</strong> es el canal de televisión de referencia en las Cuencas Mineras de Asturias. Nacimos con la vocación de dar voz a nuestra comarca, contando las historias que nos importan y acercando la actualidad local a todos los hogares.
          </p>
          <p>
            Nuestro equipo está formado por profesionales comprometidos con el periodismo de proximidad, la cultura y el entretenimiento de calidad. Desde informativos hasta programas especiales, pasando por retransmisiones de eventos locales, cubrimos todo lo que sucede en las Cuencas.
          </p>
          <p>
            Creemos en el poder de la televisión local como herramienta de cohesión social y desarrollo cultural. Cada día trabajamos para que las Cuencas tengan el escaparate mediático que se merecen.
          </p>
          <div className="bg-muted/50 border border-border rounded-lg p-8 mt-8">
            <h2 className="text-2xl font-display text-foreground mb-4">Nuestra misión</h2>
            <p>Informar, entretener y conectar a la comunidad de las Cuencas Mineras a través de contenidos televisivos de calidad, cercanos y comprometidos con el territorio.</p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default SobreNosotros;
