import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import logoAsset from "@/assets/cuencastv-7-color.png.asset.json";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Film,
  AudioLines,
  Images,
  Sparkles,
  Tags,
  Radio,
  Settings,
  Palette,
  Paintbrush,
  Menu,
  X,
  ExternalLink,
  LogOut,
  ShieldAlert,
  FileText,
  Newspaper,
  BarChart3,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Panel", to: "/admin", icon: LayoutDashboard, end: true },
  { label: "Vídeos", to: "/admin/videos", icon: Film },
  { label: "Audio", to: "/admin/audio", icon: AudioLines },
  { label: "Galería", to: "/admin/galeria", icon: Images },
  { label: "Destacado", to: "/admin/destacados", icon: Sparkles },
  { label: "Categorías", to: "/admin/categorias", icon: Tags },
  { label: "En Directo", to: "/admin/directo", icon: Radio },
  { label: "Noticias", to: "/admin/noticias", icon: Newspaper },
  { label: "Analítica", to: "/admin/analitica", icon: BarChart3 },
  { label: "Páginas", to: "/admin/paginas", icon: FileText },
  { label: "Ajustes", to: "/admin/ajustes", icon: Settings },
  { label: "Apariencia", to: "/admin/apariencia", icon: Palette },
  { label: "Temas y colores", to: "/admin/temas", icon: Paintbrush },
];


const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => {
  const navigate = useNavigate();
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };
  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pt-8 pb-6">
        <img src={logoAsset.url} alt="CuencasTV" className="h-16 w-auto object-contain" />
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-small font-museo font-bold transition-colors duration-200 ease-brand",
                isActive
                  ? "bg-primary/12 text-primary"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground",
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-gradient-brand" />
                )}
                <Icon size={18} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="px-3 pb-6 pt-4 space-y-1 border-t border-sidebar-border">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-small font-museo font-bold text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors duration-200 ease-brand"
        >
          <ExternalLink size={18} /> Ver la web
        </a>
        <Button variant="ghost" onClick={handleLogout} className="w-full justify-start px-3">
          <LogOut size={18} /> Cerrar sesión
        </Button>
      </div>
    </div>
  );
};

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    const check = async (userId: string | null) => {
      if (!userId) {
        if (mounted) {
          setSignedIn(false);
          setIsAdmin(false);
          setChecking(false);
        }
        return;
      }
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      if (mounted) {
        setSignedIn(true);
        setIsAdmin(!!data);
        setChecking(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => check(data.session?.user.id ?? null));

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      check(session?.user.id ?? null);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!checking && !signedIn) navigate("/auth");
  }, [checking, signedIn, navigate]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const currentTitle =
    NAV_ITEMS.find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to)))?.label ??
    "Panel";

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground text-small">Comprobando acceso...</p>
      </div>
    );
  }

  if (!signedIn) return null;

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="surface max-w-md w-full p-8 text-center space-y-4">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/12 border border-destructive/30">
            <ShieldAlert size={26} className="text-destructive" />
          </span>
          <h1 className="text-h3">Sin permisos</h1>
          <p className="text-small text-muted-foreground">
            Tu cuenta no tiene el rol de administrador. Contacta con el responsable del sitio para que te lo asigne.
          </p>
          <Button variant="outline" onClick={() => navigate("/")}>Volver a la web</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 bg-sidebar border-r border-sidebar-border z-30">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-background-deep/70 backdrop-blur-sm transition-opacity duration-200 ease-brand lg:hidden",
          drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
        )}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 ease-brand lg:hidden",
          drawerOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex justify-end px-3 pt-3">
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-2 rounded-md text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        <SidebarContent onNavigate={() => setDrawerOpen(false)} />
      </aside>

      <div className="flex-1 lg:pl-64">
        {/* Mobile topbar */}
        <div className="sticky top-0 z-20 glass flex items-center gap-3 px-4 py-3 lg:hidden">
          <button
            onClick={() => setDrawerOpen(true)}
            className="p-2 -ml-2 rounded-md text-foreground/80 hover:text-foreground transition-colors"
          >
            <Menu size={22} />
          </button>
          <span className="text-h4">{currentTitle}</span>
        </div>

        <main className="mx-auto w-full max-w-[1200px] px-6 py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
