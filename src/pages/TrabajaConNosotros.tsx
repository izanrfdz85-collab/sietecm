import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const TrabajaConNosotros = () => {
  const [form, setForm] = useState({ nombre: "", email: "", puesto: "", mensaje: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-24 max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-display mb-4">Trabaja con nosotros</h1>
        <p className="text-muted-foreground mb-8">
          ¿Te gustaría formar parte del equipo de CuencasTV? Envíanos tus datos y cuéntanos qué puedes aportar.
        </p>
        {sent ? (
          <div className="bg-primary/10 border border-primary/30 rounded-lg p-8 text-center">
            <h2 className="text-2xl font-display mb-2">¡Solicitud recibida!</h2>
            <p className="text-muted-foreground">Revisaremos tu perfil y nos pondremos en contacto contigo si encajas en alguna vacante.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Nombre completo</label>
              <input type="text" required value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} className="w-full bg-muted border border-border rounded px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full bg-muted border border-border rounded px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Puesto de interés</label>
              <input type="text" required value={form.puesto} onChange={e => setForm({...form, puesto: e.target.value})} placeholder="Ej: Cámara, redactor, técnico de sonido..." className="w-full bg-muted border border-border rounded px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Cuéntanos sobre ti</label>
              <textarea required rows={5} value={form.mensaje} onChange={e => setForm({...form, mensaje: e.target.value})} className="w-full bg-muted border border-border rounded px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none" />
            </div>
            <button type="submit" className="bg-primary text-primary-foreground px-8 py-3 rounded font-semibold hover:bg-primary/90 transition-colors">Enviar candidatura</button>
          </form>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default TrabajaConNosotros;
