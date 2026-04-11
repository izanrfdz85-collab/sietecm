import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Cookies = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <div className="container mx-auto px-4 py-24 max-w-3xl">
      <h1 className="text-4xl md:text-5xl font-display mb-6">Política de Cookies</h1>
      <div className="space-y-6 text-muted-foreground leading-relaxed">
        <p>Este sitio web utiliza cookies propias y de terceros para mejorar la experiencia de navegación y ofrecer contenidos de interés.</p>
        <h2 className="text-xl font-display text-foreground">¿Qué son las cookies?</h2>
        <p>Las cookies son pequeños archivos de texto que se almacenan en tu dispositivo cuando visitas un sitio web. Permiten recordar tus preferencias y mejorar la navegación.</p>
        <h2 className="text-xl font-display text-foreground">Tipos de cookies utilizadas</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className="text-foreground">Cookies técnicas:</strong> necesarias para el funcionamiento del sitio.</li>
          <li><strong className="text-foreground">Cookies analíticas:</strong> nos ayudan a entender cómo se utiliza la web.</li>
        </ul>
        <h2 className="text-xl font-display text-foreground">Gestión de cookies</h2>
        <p>Puedes configurar tu navegador para rechazar o eliminar cookies en cualquier momento.</p>
      </div>
    </div>
    <Footer />
  </div>
);

export default Cookies;
