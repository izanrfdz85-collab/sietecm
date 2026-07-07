import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Video {
  id: string;
  title: string;
  url: string | null;
  youtubeId: string | null;
  thumbnail: string | null;
}

export const useVideos = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("videos")
        .select("id, title, storage_path, youtube_id")
        .order("created_at", { ascending: false });

      if (error || !data) {
        setLoading(false);
        return;
      }

      const result: Video[] = [];
      for (const row of data) {
        if (row.youtube_id) {
          result.push({
            id: row.id,
            title: row.title,
            url: null,
            youtubeId: row.youtube_id,
            thumbnail: `https://i.ytimg.com/vi/${row.youtube_id}/hqdefault.jpg`,
          });
          continue;
        }
        if (row.storage_path) {
          const { data: signed } = await supabase.storage
            .from("videos")
            .createSignedUrl(row.storage_path, 60 * 60 * 6);
          if (signed?.signedUrl) {
            result.push({
              id: row.id,
              title: row.title,
              url: signed.signedUrl,
              youtubeId: null,
              thumbnail: null,
            });
          }
        }
      }
      setVideos(result);
      setLoading(false);
    };
    load();
  }, []);

  return { videos, loading };
};
