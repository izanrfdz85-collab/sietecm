import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface AudioItem {
  id: string;
  title: string;
  artist: string | null;
  category: string | null;
  description: string | null;
  url: string | null;
  cover: string | null;
  mediaKind: "audio" | "video";
  durationSeconds: number | null;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
}

export const AUDIOS_BUCKET = "audios";

export const signAudioFile = async (path: string | null): Promise<string | null> => {
  if (!path) return null;
  const { data } = await supabase.storage
    .from(AUDIOS_BUCKET)
    .createSignedUrl(path, 60 * 60 * 6);
  return data?.signedUrl ?? null;
};

export const useAudios = () => {
  const [audios, setAudios] = useState<AudioItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("audios")
      .select(
        "id, title, artist, category, description, storage_path, cover_path, media_kind, duration_seconds, featured, sort_order, created_at",
      )
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data) {
      setLoading(false);
      return;
    }

    const result = await Promise.all(
      data.map(async (row) => {
        const [url, cover] = await Promise.all([
          signAudioFile(row.storage_path),
          signAudioFile(row.cover_path),
        ]);
        return {
          id: row.id,
          title: row.title,
          artist: row.artist ?? null,
          category: row.category ?? null,
          description: row.description ?? null,
          url,
          cover,
          mediaKind: (row.media_kind === "video" ? "video" : "audio") as "audio" | "video",
          durationSeconds: row.duration_seconds ?? null,
          featured: row.featured ?? false,
          sortOrder: row.sort_order ?? 0,
          createdAt: row.created_at,
        };
      }),
    );

    setAudios(result.filter((a) => !!a.url));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { audios, loading, reload: load };
};
