import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Video {
  id: string;
  title: string;
  url: string;
}

const ALaCartaSection = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("videos")
        .select("id, title, storage_path")
        .order("created_at", { ascending: false });

      if (error || !data) {
        setLoading(false);
        return;
      }

      const withUrls: Video[] = [];
      for (const row of data) {
        const { data: signed } = await supabase.storage
          .from("videos")
          .createSignedUrl(row.storage_path, 60 * 60 * 6);
        if (signed?.signedUrl) {
          withUrls.push({ id: row.id, title: row.title, url: signed.signedUrl });
        }
      }
      setVideos(withUrls);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <section id="alacarta" className="py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-4xl md:text-5xl font-display">A LA CARTA</h2>
        </div>

        {loading ? (
          <p className="text-muted-foreground">Cargando vídeos...</p>
        ) : videos.length === 0 ? (
          <p className="text-muted-foreground">Todavía no hay vídeos disponibles.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <div key={video.id} className="rounded-lg overflow-hidden bg-background border border-border">
                <div className="aspect-video bg-black">
                  <video src={video.url} controls className="w-full h-full" />
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium text-foreground line-clamp-2">{video.title}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ALaCartaSection;
