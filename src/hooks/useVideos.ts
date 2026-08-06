import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const DEFAULT_EXPIRED_MESSAGE =
  "Los derechos de emisión de este contenido han caducado.";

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
  /** Fecha (YYYY-MM-DD) hasta la que el vídeo está disponible. null = indefinido. */
  availableUntil: string | null;
  /** Mensaje mostrado cuando el vídeo ha caducado. */
  expiredMessage: string | null;
  /** Qué hacer en el grid público cuando caduca: ocultarlo o mostrarlo con badge. */
  expiredVisibility: "hidden" | "badge";
  /** Ruta de la pista .vtt de subtítulos en storage (si existe). */
  subtitlesPath: string | null;
  subtitlesUrl: string | null;
}

/** True si la fecha de disponibilidad ya ha pasado (se comprueba al final del día). */
export const isVideoExpired = (video: Pick<Video, "availableUntil">): boolean => {
  if (!video.availableUntil) return false;
  const end = new Date(`${video.availableUntil}T23:59:59`);
  if (Number.isNaN(end.getTime())) return false;
  return Date.now() > end.getTime();
};

/** Días que faltan para caducar (null si no caduca). */
export const daysUntilExpiry = (
  video: Pick<Video, "availableUntil">,
): number | null => {
  if (!video.availableUntil) return null;
  const end = new Date(`${video.availableUntil}T23:59:59`);
  if (Number.isNaN(end.getTime())) return null;
  return Math.ceil((end.getTime() - Date.now()) / 86_400_000);
};

export const expiredMessageOf = (video: Pick<Video, "expiredMessage">): string =>
  video.expiredMessage?.trim() || DEFAULT_EXPIRED_MESSAGE;

/** Vídeos visibles en los grids públicos (oculta los caducados marcados como "hidden"). */
export const visibleVideos = (videos: Video[]): Video[] =>
  videos.filter((v) => !(isVideoExpired(v) && v.expiredVisibility === "hidden"));

export const useVideos = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: dbError } = await supabase
      .from("videos")
      .select(
        "id, title, storage_path, youtube_id, category, description, featured, created_at, sort_order, duration_seconds, available_until, expired_message, expired_visibility, subtitles_path",
      )
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (dbError || !data) {
      setError(dbError ? new Error(dbError.message) : new Error("Error de carga"));
      setVideos([]);
      setLoading(false);
      return;
    }

    const result: Video[] = [];
    for (const row of data) {
      let subtitlesUrl: string | null = null;
      if (row.subtitles_path) {
        const { data: signedVtt } = await supabase.storage
          .from("videos")
          .createSignedUrl(row.subtitles_path, 60 * 60 * 6);
        subtitlesUrl = signedVtt?.signedUrl ?? null;
      }

      const base = {
        id: row.id,
        title: row.title,
        category: row.category ?? null,
        description: row.description ?? null,
        featured: row.featured ?? false,
        createdAt: row.created_at,
        sortOrder: row.sort_order ?? 0,
        durationSeconds: row.duration_seconds ?? null,
        availableUntil: row.available_until ?? null,
        expiredMessage: row.expired_message ?? null,
        expiredVisibility: (row.expired_visibility === "badge" ? "badge" : "hidden") as
          | "hidden"
          | "badge",
        subtitlesPath: row.subtitles_path ?? null,
        subtitlesUrl,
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
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { videos, loading, error, reload: load };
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
