import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSiteSettings, useSaveSetting } from "@/hooks/useSiteSettings";
import { uploadSiteAsset, signSiteAsset } from "@/lib/siteAssets";
import { AdminPage, Panel, Field } from "./AdminUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Instagram, Facebook, Youtube } from "lucide-react";

const AdminAjustes = () => {
  const { settings, loading } = useSiteSettings();
  const save = useSaveSetting();

  const [siteName, setSiteName] = useState("");
  const [tagline, setTagline] = useState("");
  const [logoPath, setLogoPath] = useState<string | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactAddress, setContactAddress] = useState("");

  const [instagram, setInstagram] = useState("");
  const [facebook, setFacebook] = useState("");
  const [youtube, setYoutube] = useState("");
  const [tiktok, setTiktok] = useState("");

  const [avisoLegal, setAvisoLegal] = useState("");
  const [privacidad, setPrivacidad] = useState("");
  const [cookies, setCookies] = useState("");

  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!loading) {
      setSiteName(settings.general.siteName);
      setTagline(settings.general.tagline);
      setLogoPath(settings.general.logoPath);
      setContactEmail(settings.general.contactEmail);
      setContactPhone(settings.general.contactPhone);
      setContactAddress(settings.general.contactAddress);
      setInstagram(settings.social.instagram);
      setFacebook(settings.social.facebook);
      setYoutube(settings.social.youtube);
      setTiktok(settings.social.tiktok);
      setAvisoLegal(settings.legal.avisoLegal);
      setPrivacidad(settings.legal.privacidad);
      setCookies(settings.legal.cookies);
      signSiteAsset(settings.general.logoPath).then(setLogoPreview);
      setDirty(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const markDirty = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setDirty(true);
  };

  const handleLogoFile = async (file: File) => {
    try {
      const path = await uploadSiteAsset(file, "brand");
      setLogoPath(path);
      setLogoPreview(await signSiteAsset(path));
      setDirty(true);
    } catch {
      toast.error("No se pudo subir el logo");
    }
  };

  const handleSaveAll = async () => {
    try {
      await Promise.all([
        save.mutateAsync({
          key: "general",
          value: { siteName, tagline, logoPath, contactEmail, contactPhone, contactAddress },
        }),
        save.mutateAsync({ key: "social", value: { instagram, facebook, youtube, tiktok } }),
        save.mutateAsync({ key: "legal", value: { avisoLegal, privacidad, cookies } }),
      ]);
      toast.success("Ajustes guardados");
      setDirty(false);
    } catch {
      toast.error("No se pudieron guardar los ajustes");
    }
  };

  return (
    <AdminPage
      title="Ajustes"
      description="Configura la información general, redes sociales y textos legales del sitio."
      actions={
        <Button onClick={handleSaveAll} disabled={save.isPending || !dirty}>
          {save.isPending ? "Guardando..." : dirty ? "Guardar cambios" : "Sin cambios"}
        </Button>
      }
    >
      <Panel title="General">
        <Field label="Nombre del sitio">
          <Input value={siteName} onChange={(e) => markDirty(setSiteName)(e.target.value)} />
        </Field>
        <Field label="Tagline">
          <Textarea rows={2} value={tagline} onChange={(e) => markDirty(setTagline)(e.target.value)} />
        </Field>
        <Field label="Logo">
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-lg bg-background-deep border border-border flex items-center justify-center overflow-hidden">
              {logoPreview && <img src={logoPreview} alt="Logo" className="max-w-full max-h-full object-contain" />}
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => e.target.files?.[0] && handleLogoFile(e.target.files[0])}
              className="text-small text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary file:text-primary-foreground file:font-museo file:font-bold"
            />
          </div>
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Email de contacto">
            <Input value={contactEmail} onChange={(e) => markDirty(setContactEmail)(e.target.value)} />
          </Field>
          <Field label="Teléfono">
            <Input value={contactPhone} onChange={(e) => markDirty(setContactPhone)(e.target.value)} />
          </Field>
        </div>
        <Field label="Dirección">
          <Input value={contactAddress} onChange={(e) => markDirty(setContactAddress)(e.target.value)} />
        </Field>
      </Panel>

      <Panel title="Redes sociales">
        <Field label="Instagram">
          <div className="flex items-center gap-2">
            <Instagram size={18} className="text-muted-foreground shrink-0" />
            <Input value={instagram} onChange={(e) => markDirty(setInstagram)(e.target.value)} placeholder="https://instagram.com/..." />
          </div>
        </Field>
        <Field label="Facebook">
          <div className="flex items-center gap-2">
            <Facebook size={18} className="text-muted-foreground shrink-0" />
            <Input value={facebook} onChange={(e) => markDirty(setFacebook)(e.target.value)} placeholder="https://facebook.com/..." />
          </div>
        </Field>
        <Field label="YouTube">
          <div className="flex items-center gap-2">
            <Youtube size={18} className="text-muted-foreground shrink-0" />
            <Input value={youtube} onChange={(e) => markDirty(setYoutube)(e.target.value)} placeholder="https://youtube.com/@..." />
          </div>
        </Field>
        <Field label="TikTok">
          <Input value={tiktok} onChange={(e) => markDirty(setTiktok)(e.target.value)} placeholder="https://tiktok.com/@..." />
        </Field>
      </Panel>

      <Panel title="Textos legales" description="Se muestran como texto plano en las páginas públicas correspondientes.">
        <Field label="Aviso legal">
          <Textarea rows={5} value={avisoLegal} onChange={(e) => markDirty(setAvisoLegal)(e.target.value)} />
        </Field>
        <Field label="Política de privacidad">
          <Textarea rows={5} value={privacidad} onChange={(e) => markDirty(setPrivacidad)(e.target.value)} />
        </Field>
        <Field label="Política de cookies">
          <Textarea rows={5} value={cookies} onChange={(e) => markDirty(setCookies)(e.target.value)} />
        </Field>
      </Panel>
    </AdminPage>
  );
};

export default AdminAjustes;
