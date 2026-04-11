import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Publicidad = () => {
  const [form, setForm] = useState({ empresa: "", email: "", telefono: "", mensaje: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-24 max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-display mb-4">Publicidad</h1>
        <p className="text-muted-foreground mb-8">
          Anuncia tu empresa en CuencasTV de forma totalmente gratuita y llega a miles de espectadores en las Cuencas. Cuéntanos tu proyecto y te preparamos una propuesta a medida.
        </p>
        {sent ? (
          <div className="bg-primary/10 border border-primary/30 rounded-lg p-8 text-center">
            <h2 className="text-2xl font-display mb-2">¡Solicitud recibida!</h2>
            <p className="text-muted-foreground">Nuestro equipo comercial se pondrá en contacto contigo en breve.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Empresa / Nombre</label>
              <input type="text" required value={form.empresa} onChange={e => setForm({...form, empresa: e.target.value})} className="w-full bg-muted border border-border rounded px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full bg-muted border border-border rounded px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Teléfono</label>
              <input type="tel" value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} className="w-full bg-muted border border-border rounded px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">¿Qué tipo de publicidad te interesa?</label>
              <textarea required rows={5} value={form.mensaje} onChange={e => setForm({...form, mensaje: e.target.value})} placeholder="Spot publicitario, patrocinio de programa, banner en web..." className="w-full bg-muted border border-border rounded px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none" />
            </div>
            <button type="submit" className="bg-primary text-primary-foreground px-8 py-3 rounded font-semibold hover:bg-primary/90 transition-colors">Solicitar información</button>
          </form>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Publicidad;
