import { useState } from "react";
import StaticPageLayout from "@/components/StaticPageLayout";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const TrabajaConNosotros = () => {
  const { settings } = useSiteSettings();
  const content = settings.pages.trabaja;
  const [form, setForm] = useState({ nombre: "", email: "", puesto: "", mensaje: "" });
  const [sent, setSent] = useState(false);

  return (
    <StaticPageLayout title={content.title} intro={content.intro} body={content.body} width="max-w-2xl">
      {sent ? (
        <div className="surface p-8 text-center">
          <h2 className="text-h3">{content.successTitle}</h2>
          <p className="mt-2 text-small text-muted-foreground">{content.successText}</p>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className="space-y-5"
        >
          <Input
            required
            placeholder="Nombre completo"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          />
          <Input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            required
            placeholder="Puesto de interés (cámara, redactor, sonido...)"
            value={form.puesto}
            onChange={(e) => setForm({ ...form, puesto: e.target.value })}
          />
          <Textarea
            required
            rows={5}
            placeholder="Cuéntanos sobre ti"
            value={form.mensaje}
            onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
          />
          <Button type="submit" size="lg">{content.buttonLabel}</Button>
        </form>
      )}
    </StaticPageLayout>
  );
};

export default TrabajaConNosotros;
