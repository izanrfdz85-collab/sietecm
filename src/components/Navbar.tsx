import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import defaultLogo from "@/assets/cuencastv-7-color.png.asset.json";
import AccessibilityMenu from "@/components/AccessibilityMenu";
import LiquidGlass from "@/components/liquid-glass/LiquidGlass";

import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useSignedAsset } from "@/hooks/useSignedAsset";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Inicio", href: "/" },
  { label: "En Directo", href: "/#envivo" },
  { label: "A La Carta", href: "/a-la-carta" },
  { label: "Audio", href: "/audio" },
  { label: "Galería", href: "/galeria" },
  { label: "Programación", href: "/#programacion" },
  { label: "Noticias", href: "/noticias" },
];

const SECTION_IDS = ["envivo", "alacarta", "programacion", "noticias"];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const { settings } = useSiteSettings();
  const signedLogo = useSignedAsset(settings.general.logoPath);
  const logo = signedLogo ?? defaultLogo.url;
  const siteName = settings.general.siteName || "LaSiete";
  const isLive = settings.live.isLive;

  /* Marca la sección activa mientras se navega por la portada */
  useEffect(() => {
    if (location.pathname !== "/") {
      setActiveSection(null);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.05, 0.25, 0.6] },
    );
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [location.pathname]);

  /* Cabecera transparente sobre el destacado y sólida al desplazarse */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Bloquea el scroll del body con el menú móvil abierto */
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => {
    if (href === "/") return location.pathname === "/" && !activeSection;
    const [path, hash] = href.split("#");
    if (hash) return location.pathname === "/" && activeSection === hash;
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const handleClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    setOpen(false);

    if (href === "/") {
      navigate("/");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const [path, hash] = href.split("#");

    if (!hash) {
      navigate(path || "/");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (location.pathname === "/" || path === "/") {
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    navigate("/");
    setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
    }, 120);
  };

  return (
    <>
      <header className={cn(
          "fixed inset-x-0 top-0 z-[60] border-b bg-origin-border transition-[background-color,border-color,backdrop-filter] duration-300 ease-brand",
          open
            ? "border-border bg-surface-deep/95 backdrop-blur-xl"
            : scrolled
              ? /* Sin backdrop-filter aquí: si no, la pastilla de cristal no puede desenfocar lo que hay detrás */
                "border-white/10 bg-surface-deep/40"
              : "border-transparent bg-gradient-to-b from-black/75 via-black/30 to-transparent",
        )}>
        <nav
          className="shell flex h-20 items-center justify-between md:h-24"
          aria-label="Navegación principal"
        >
          <a
            href="/"
            onClick={(e) => handleClick(e, "/")}
            className="flex shrink-0 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <img
              src={logo}
              alt={siteName}
              width={320}
              height={96}
              className="h-14 w-auto md:h-16"
            />
            <span className="brand-title hidden text-h4 xl:block">{siteName}</span>
          </a>

          <div className="hidden items-center gap-3 lg:flex">
            <LiquidGlass padding="10px 26px" displacementScale={35}>
              <div className="flex items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleClick(e, link.href)}
                data-active={isActive(link.href)}
                className="nav-link rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                {link.label}
                {link.label === "En Directo" && isLive && (
                <span
                  className="ml-1.5 inline-block h-1.5 w-1.5 animate-pulse-soft rounded-full bg-destructive align-middle"
                  aria-label="En emisión"
                />
              )}
              </a>
            ))}
              </div>
            </LiquidGlass>
            <AccessibilityMenu />
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <AccessibilityMenu />
            <button
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground transition-colors duration-200 hover:border-primary/50 hover:text-primary"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
            >
              <span className="relative block h-6 w-6">
                <Menu
                  size={24}
                  className={cn(
                    "absolute inset-0 transition-all duration-300 ease-brand",
                    open ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100",
                  )}
                />
                <X
                  size={24}
                  className={cn(
                    "absolute inset-0 transition-all duration-300 ease-brand",
                    open ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0",
                  )}
                />
              </span>
            </button>
          </div>

        </nav>
      </header>

      {/* Panel móvil animado */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden={!open}
        className={cn(
          "fixed inset-0 z-40 bg-surface-deep/70 backdrop-blur-sm transition-opacity duration-300 ease-brand lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <div
        className={cn(
          "glass glass-strong fixed right-0 top-0 z-50 flex h-full w-[82%] max-w-sm flex-col gap-2 border-l border-border px-6 pt-28 transition-transform duration-300 ease-brand lg:hidden",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        {navLinks.map((link, i) => (
          <a
            key={link.label}
            href={link.href}
            onClick={(e) => handleClick(e, link.href)}
            data-active={isActive(link.href)}
            style={{ transitionDelay: open ? `${80 + i * 40}ms` : "0ms" }}
            className={cn(
              "rounded-lg border border-transparent px-4 py-3 font-museo text-body font-bold text-muted-foreground transition-all duration-300 ease-brand hover:border-[var(--glass-border)] hover:text-foreground data-[active=true]:border-[var(--glass-border)] data-[active=true]:bg-primary/12 data-[active=true]:text-primary",
              open ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0",
            )}
          >
            {link.label}
            {link.label === "En Directo" && isLive && (
                <span
                  className="ml-1.5 inline-block h-1.5 w-1.5 animate-pulse-soft rounded-full bg-destructive align-middle"
                  aria-label="En emisión"
                />
              )}
          </a>
        ))}
      </div>
    </>
  );
};

export default Navbar;
