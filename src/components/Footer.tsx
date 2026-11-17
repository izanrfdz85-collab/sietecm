import { Link } from "react-router-dom";
import { Facebook, Instagram, Music2, Youtube } from "lucide-react";
import defaultLogo from "@/assets/cuencastv-7-color.png.asset.json";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useSignedAsset } from "@/hooks/useSignedAsset";

const footerColumns = [
  {
    title: "Contenido",
    links: [
      { label: "En Directo", href: "/#envivo" },
      { label: "A La Carta", href: "/a-la-carta" },
      { label: "Galería", href: "/galeria" },
      { label: "Programación", href: "/#programacion" },
    ],
  },
  {
    title: "CuencasTV",
    links: [
      { label: "Sobre nosotros", href: "/sobre-nosotros" },
      { label: "Trabaja con nosotros", href: "/trabaja-con-nosotros" },
      { label: "Publicidad", href: "/publicidad" },
      { label: "Contacto", href: "/contacto" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Aviso legal", href: "/aviso-legal" },
      { label: "Privacidad", href: "/privacidad" },
      { label: "Cookies", href: "/cookies" },
      { label: "Accesibilidad", href: "/contacto" },
    ],
  },
];

const Footer = () => {
  const { settings } = useSiteSettings();
  const signedLogo = useSignedAsset(settings.general.logoPath);
  const logo = signedLogo ?? defaultLogo.url;
  const { siteName, tagline, contactEmail, contactPhone, contactAddress } = settings.general;
  const { instagram, facebook, youtube, tiktok } = settings.social;

  const socials = [
    { href: instagram, label: "Instagram", Icon: Instagram },
    { href: facebook, label: "Facebook", Icon: Facebook },
    { href: youtube, label: "YouTube", Icon: Youtube },
    { href: tiktok, label: "TikTok", Icon: Music2 },
  ].filter((s) => !!s.href);

  return (
    <footer className="relative isolate overflow-hidden border-t border-primary/20 bg-surface-deep">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-brand" />
      <div className="footer-seven" aria-hidden="true">7</div>
      <div className="shell relative py-16 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4 lg:grid-cols-[1.35fr_.65fr_.65fr_.65fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-5">
              <img src={logo} alt={siteName} width={260} height={135} className="h-24 w-auto" />
              <span className="brand-title text-h2">{siteName}</span>
            </div>
            <p className="max-w-sm text-small text-muted-foreground">{tagline}</p>

            {socials.length > 0 && (
              <div className="flex gap-2 pt-1">
                {socials.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted-foreground transition-all duration-200 ease-brand hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {footerColumns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="label-museo mb-5 flex items-center gap-2 text-primary">
                <span aria-hidden="true">//</span> {col.title}
              </h3>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-small font-medium text-muted-foreground transition-all duration-200 ease-brand hover:pl-1 hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {(contactEmail || contactPhone || contactAddress) && (
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-2 border-t border-border pt-6 text-meta text-muted-foreground">
            {contactEmail && (
              <a href={`mailto:${contactEmail}`} className="transition-colors hover:text-primary">
                {contactEmail}
              </a>
            )}
            {contactPhone && <span>{contactPhone}</span>}
            {contactAddress && <span>{contactAddress}</span>}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-meta text-muted-foreground">
          <span>© {new Date().getFullYear()} {siteName}. Todos los derechos reservados.</span>
          <span className="label-museo text-primary">Hecho en las Cuencas · 07</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
