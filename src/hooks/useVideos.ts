import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Video {
  id: string;
  title: string;
  url: string | null;
  youtubeId: string | null;
  thumbnail: string | null;
  category: string | null;
  description: string | null;
  featured: boolean;
  createdAt: string;
  sortOrder: number;
  durationSeconds: number | null;
}

export const useVideos = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("videos")
        .select("id, title, storage_path, youtube_id, category, description, featured, created_at, sort_order, duration_seconds")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error || !data) {
        setLoading(false);
        return;
      }

      const result: Video[] = [];
      for (const row of data) {
        const base = {
          id: row.id,
          title: row.title,
          category: row.category ?? null,
          description: row.description ?? null,
          featured: row.featured ?? false,
          createdAt: row.created_at,
          sortOrder: row.sort_order ?? 0,
          durationSeconds: row.duration_seconds ?? null,
        };
        if (row.youtube_id) {
          result.push({
            ...base,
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
              ...base,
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

export const formatDuration = (seconds: number | null): string | null => {
  if (!seconds || seconds <= 0) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
};

export const formatDate = (iso: string): string => {
  try {
    return new Date(iso).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
};
