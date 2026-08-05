import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Contacto from "./pages/Contacto.tsx";
import TrabajaConNosotros from "./pages/TrabajaConNosotros.tsx";
import Publicidad from "./pages/Publicidad.tsx";
import SobreNosotros from "./pages/SobreNosotros.tsx";
import AvisoLegal from "./pages/AvisoLegal.tsx";
import Privacidad from "./pages/Privacidad.tsx";
import Cookies from "./pages/Cookies.tsx";
import Auth from "./pages/Auth.tsx";
import ALaCarta from "./pages/ALaCarta.tsx";
import Audio from "./pages/Audio.tsx";
import Charangas2026 from "./pages/Charangas2026.tsx";
import Galeria from "./pages/Galeria.tsx";
import GaleriaAlbum from "./pages/GaleriaAlbum.tsx";
import Noticias from "./pages/Noticias.tsx";
import NoticiaDetalle from "./pages/NoticiaDetalle.tsx";
import AdminLayout from "./pages/admin/AdminLayout.tsx";
import AdminDashboard from "./pages/admin/AdminDashboard.tsx";
import AdminVideos from "./pages/admin/AdminVideos.tsx";
import AdminAudios from "./pages/admin/AdminAudios.tsx";
import AdminGaleriaPage from "./pages/admin/AdminGaleriaPage.tsx";
import AdminHero from "./pages/admin/AdminHero.tsx";
import AdminCategorias from "./pages/admin/AdminCategorias.tsx";
import AdminDirecto from "./pages/admin/AdminDirecto.tsx";
import AdminAjustes from "./pages/admin/AdminAjustes.tsx";
import AdminPaginas from "./pages/admin/AdminPaginas.tsx";
import AdminApariencia from "./pages/admin/AdminApariencia.tsx";
import AdminTemas from "./pages/admin/AdminTemas.tsx";
import AdminNoticias from "./pages/admin/AdminNoticias.tsx";
import AdminAnalitica from "./pages/admin/AdminAnalitica.tsx";
import ThemeProvider from "./components/ThemeProvider.tsx";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <ThemeProvider />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/trabaja-con-nosotros" element={<TrabajaConNosotros />} />
          <Route path="/publicidad" element={<Publicidad />} />
          <Route path="/sobre-nosotros" element={<SobreNosotros />} />
          <Route path="/aviso-legal" element={<AvisoLegal />} />
          <Route path="/privacidad" element={<Privacidad />} />
          <Route path="/cookies" element={<Cookies />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/a-la-carta" element={<ALaCarta />} />
          <Route path="/audio" element={<Audio />} />
          <Route path="/charangas-2026" element={<Charangas2026 />} />
          <Route path="/galeria" element={<Galeria />} />
          <Route path="/galeria/:id" element={<GaleriaAlbum />} />
          <Route path="/noticias" element={<Noticias />} />
          <Route path="/noticias/:slug" element={<NoticiaDetalle />} />

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="videos" element={<AdminVideos />} />
            <Route path="audio" element={<AdminAudios />} />
            <Route path="galeria" element={<AdminGaleriaPage />} />
            <Route path="destacados" element={<AdminHero />} />
            <Route path="categorias" element={<AdminCategorias />} />
            <Route path="directo" element={<AdminDirecto />} />
            <Route path="ajustes" element={<AdminAjustes />} />
            <Route path="paginas" element={<AdminPaginas />} />
            <Route path="noticias" element={<AdminNoticias />} />
            <Route path="analitica" element={<AdminAnalitica />} />

            <Route path="apariencia" element={<AdminApariencia />} />
            <Route path="temas" element={<AdminTemas />} />
          </Route>

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
