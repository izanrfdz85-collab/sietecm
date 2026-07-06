import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Video {
  id: string;
  title: string;
  url: string;
}

export const useVideos = () => {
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

  return { videos, loading };
};
