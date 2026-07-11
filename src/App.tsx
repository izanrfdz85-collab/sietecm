import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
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
import Admin from "./pages/Admin.tsx";
import ALaCarta from "./pages/ALaCarta.tsx";
import Charangas2026 from "./pages/Charangas2026.tsx";
import Galeria from "./pages/Galeria.tsx";
import GaleriaAlbum from "./pages/GaleriaAlbum.tsx";
import AdminGaleria from "./pages/AdminGaleria.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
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
          <Route path="/admin" element={<Admin />} />
          <Route path="/a-la-carta" element={<ALaCarta />} />
          <Route path="/charangas-2026" element={<Charangas2026 />} />
          <Route path="/galeria" element={<Galeria />} />
          <Route path="/galeria/:id" element={<GaleriaAlbum />} />
          <Route path="/admin/galeria" element={<AdminGaleria />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
