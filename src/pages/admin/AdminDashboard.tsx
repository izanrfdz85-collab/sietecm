import { Link } from "react-router-dom";
import { useVideos, formatDate } from "@/hooks/useVideos";
import { useAlbums } from "@/hooks/useGallery";
import { useCategories } from "@/hooks/useCategories";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { AdminPage, Panel } from "./AdminUI";
import { Button } from "@/components/ui/button";
import { MediaSkeleton } from "@/components/StateBlocks";
import { Film, Images, Tags, Radio, Upload, Plus, FileVideo } from "lucide-react";

const StatCard = ({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ElementType;
  value: React.ReactNode;
  label: string;
}) => (
  <div className="surface p-6 flex items-center gap-4">
    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-brand-soft border border-[var(--glass-border)] shrink-0">
      <Icon size={22} className="text-primary" />
    </span>
    <div>
      <p className="text-h2 leading-none">{value}</p>
      <p className="label-museo text-muted-foreground mt-1">{label}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const { videos, loading: videosLoading } = useVideos();
  const { albums, loading: albumsLoading } = useAlbums();
  const { categories, loading: categoriesLoading } = useCategories();
  const { settings, loading: settingsLoading } = useSiteSettings();

  const loading = videosLoading || albumsLoading || categoriesLoading || settingsLoading;

  const totalPhotos = albums.reduce((sum, a) => sum + a.photoCount, 0);
  const lastVideos = [...videos]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);
  const lastAlbums = [...albums]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <AdminPage title="Panel" description="Resumen general de CuencasTV.">
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <MediaSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard icon={Film} value={videos.length} label="Vídeos" />
          <StatCard icon={Images} value={albums.length} label="Álbumes" />
          <StatCard icon={Images} value={totalPhotos} label="Fotos" />
          <StatCard icon={Tags} value={categories.length} label="Categorías" />
          <StatCard
            icon={Radio}
            value={settings.live.isLive ? "En directo" : "Offline"}
            label="Estado del directo"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel title="Últimos vídeos subidos">
          {lastVideos.length === 0 ? (
            <p className="text-small text-muted-foreground">Aún no hay vídeos.</p>
          ) : (
            <div className="space-y-3">
              {lastVideos.map((v) => (
                <div key={v.id} className="flex items-center gap-3">
                  <div className="w-16 h-10 rounded-media overflow-hidden bg-background-deep flex items-center justify-center shrink-0">
                    {v.thumbnail ? (
                      <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />
                    ) : (
                      <FileVideo size={16} className="text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-small font-medium truncate">{v.title}</p>
                    <p className="text-meta text-muted-foreground">{formatDate(v.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Button asChild variant="outline" className="w-full">
            <Link to="/admin/videos"><Upload size={16} /> Subir vídeo</Link>
          </Button>
        </Panel>

        <Panel title="Últimos álbumes">
          {lastAlbums.length === 0 ? (
            <p className="text-small text-muted-foreground">Aún no hay álbumes.</p>
          ) : (
            <div className="space-y-3">
              {lastAlbums.map((a) => (
                <div key={a.id} className="flex items-center gap-3">
                  <div className="w-16 h-10 rounded-media overflow-hidden bg-background-deep flex items-center justify-center shrink-0">
                    {a.coverUrl ? (
                      <img src={a.coverUrl} alt={a.title} className="w-full h-full object-cover" />
                    ) : (
                      <Images size={16} className="text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-small font-medium truncate">{a.title}</p>
                    <p className="text-meta text-muted-foreground">{a.photoCount} fotos</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Button asChild variant="outline" className="w-full">
            <Link to="/admin/galeria"><Plus size={16} /> Nuevo álbum</Link>
          </Button>
        </Panel>
      </div>
    </AdminPage>
  );
};

export default AdminDashboard;
