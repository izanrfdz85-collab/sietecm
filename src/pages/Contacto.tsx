import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Contacto = () => {
  const [form, setForm] = useState({ nombre: "", email: "", mensaje: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-24 max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-display mb-4">Contacto</h1>
        <p className="text-muted-foreground mb-8">
          ¿Tienes alguna consulta, sugerencia o quieres ponerte en contacto con nosotros? Rellena el formulario y te responderemos lo antes posible.
        </p>
        {sent ? (
          <div className="bg-primary/10 border border-primary/30 rounded-lg p-8 text-center">
            <h2 className="text-2xl font-display mb-2">¡Mensaje enviado!</h2>
            <p className="text-muted-foreground">Gracias por contactar con CuencasTV. Te responderemos pronto.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Nombre</label>
              <input type="text" required value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} className="w-full bg-muted border border-border rounded px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full bg-muted border border-border rounded px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Mensaje</label>
              <textarea required rows={5} value={form.mensaje} onChange={e => setForm({...form, mensaje: e.target.value})} className="w-full bg-muted border border-border rounded px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none" />
            </div>
            <button type="submit" className="bg-primary text-primary-foreground px-8 py-3 rounded font-semibold hover:bg-primary/90 transition-colors">Enviar mensaje</button>
          </form>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Contacto;
