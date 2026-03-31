import logo from "@/assets/logo.png";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src={logo} alt="CuencasTV" width={220} height={68} className="h-16 w-auto" />
              <span className="font-display text-2xl">CUENCASTV</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Tu canal de televisión favorito. Entretenimiento, noticias y mucho más, las 24 horas del día.
            </p>
          </div>

          {[
            { title: "Programación", links: ["Parrilla TV", "Shows", "Películas", "Documentales"] },
            { title: "CuencasTV", links: ["Sobre nosotros", "Trabaja con nosotros", "Publicidad", "Contacto"] },
            { title: "Legal", links: ["Aviso legal", "Privacidad", "Cookies", "Accesibilidad"] },
          ].map((col) => (
            <div key={col.title}>
              <h4 className="font-display text-lg mb-4">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-border text-center text-xs text-muted-foreground">
          © 2026 CuencasTV. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
