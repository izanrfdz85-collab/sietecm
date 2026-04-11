import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const AvisoLegal = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <div className="container mx-auto px-4 py-24 max-w-3xl">
      <h1 className="text-4xl md:text-5xl font-display mb-6">Aviso Legal</h1>
      <div className="space-y-6 text-muted-foreground leading-relaxed">
        <p>En cumplimiento de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa que este sitio web es propiedad de CuencasTV.</p>
        <h2 className="text-xl font-display text-foreground">Datos identificativos</h2>
        <p>Denominación: CuencasTV<br/>Domicilio: Cuencas Mineras, Asturias, España<br/>Contacto: info@cuencastv.es</p>
        <h2 className="text-xl font-display text-foreground">Propiedad intelectual</h2>
        <p>Todos los contenidos de este sitio web, incluyendo textos, fotografías, gráficos, imágenes, iconos, tecnología, software, así como su diseño gráfico y códigos fuente, constituyen una obra cuya propiedad pertenece a CuencasTV.</p>
        <h2 className="text-xl font-display text-foreground">Responsabilidad</h2>
        <p>CuencasTV no se hace responsable de los daños y perjuicios que pudieran derivarse del uso de la información contenida en esta web.</p>
      </div>
    </div>
    <Footer />
  </div>
);

export default AvisoLegal;
