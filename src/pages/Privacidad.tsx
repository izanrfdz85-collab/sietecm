import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Privacidad = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <div className="container mx-auto px-4 py-24 max-w-3xl">
      <h1 className="text-4xl md:text-5xl font-display mb-6">Política de Privacidad</h1>
      <div className="space-y-6 text-muted-foreground leading-relaxed">
        <p>En CuencasTV tratamos la información que nos facilitas con el fin de prestarte los servicios solicitados y realizar la facturación de los mismos.</p>
        <h2 className="text-xl font-display text-foreground">Datos recogidos</h2>
        <p>Los datos personales que recogemos a través de los formularios de esta web incluyen: nombre, email, teléfono y cualquier información que nos facilites voluntariamente.</p>
        <h2 className="text-xl font-display text-foreground">Finalidad</h2>
        <p>Los datos serán utilizados exclusivamente para responder a tus consultas, gestionar candidaturas de empleo o preparar propuestas comerciales de publicidad.</p>
        <h2 className="text-xl font-display text-foreground">Derechos</h2>
        <p>Puedes ejercer tus derechos de acceso, rectificación, supresión, limitación, portabilidad y oposición enviando un email a info@cuencastv.es.</p>
      </div>
    </div>
    <Footer />
  </div>
);

export default Privacidad;
