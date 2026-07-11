import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Album {
  id: string;
  title: string;
  description: string | null;
  eventDate: string | null;
  coverPath: string | null;
  coverUrl: string | null;
  sortOrder: number;
  photoCount: number;
  createdAt: string;
}

export interface GalleryImage {
  id: string;
  albumId: string;
  storagePath: string;
  url: string | null;
  width: number | null;
  height: number | null;
  sortOrder: number;
  createdAt: string;
}

const SIGN_TTL = 60 * 60 * 6;

async function signPaths(paths: string[]): Promise<Record<string, string>> {
  const map: Record<string, string> = {};
  const unique = Array.from(new Set(paths.filter(Boolean)));
  if (unique.length === 0) return map;
  const { data } = await supabase.storage.from("gallery").createSignedUrls(unique, SIGN_TTL);
  data?.forEach((d) => {
    if (d.path && d.signedUrl) map[d.path] = d.signedUrl;
  });
  return map;
}

export const useAlbums = () => {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data: albumRows } = await supabase
      .from("albums")
      .select("id, title, description, event_date, cover_path, sort_order, created_at")
      .order("sort_order", { ascending: true })
      .order("event_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    const { data: imgRows } = await supabase
      .from("gallery_images")
      .select("album_id, storage_path, sort_order");

    const rows = albumRows ?? [];
    // Count + fallback cover per album
    const counts: Record<string, number> = {};
    const firstImg: Record<string, string> = {};
    (imgRows ?? [])
      .slice()
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .forEach((img) => {
        counts[img.album_id] = (counts[img.album_id] ?? 0) + 1;
        if (!firstImg[img.album_id]) firstImg[img.album_id] = img.storage_path;
      });

    const coverPaths = rows.map((r) => r.cover_path || firstImg[r.id]).filter(Boolean) as string[];
    const urls = await signPaths(coverPaths);

    setAlbums(
      rows.map((r) => {
        const cp = r.cover_path || firstImg[r.id] || null;
        return {
          id: r.id,
          title: r.title,
          description: r.description ?? null,
          eventDate: r.event_date ?? null,
          coverPath: cp,
          coverUrl: cp ? urls[cp] ?? null : null,
          sortOrder: r.sort_order ?? 0,
          photoCount: counts[r.id] ?? 0,
          createdAt: r.created_at,
        };
      }),
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { albums, loading, reload: load };
};

export const useAlbum = (albumId: string | undefined) => {
  const [album, setAlbum] = useState<Album | null>(null);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!albumId) return;
    setLoading(true);
    const { data: albumRow } = await supabase
      .from("albums")
      .select("id, title, description, event_date, cover_path, sort_order, created_at")
      .eq("id", albumId)
      .maybeSingle();

    const { data: imgRows } = await supabase
      .from("gallery_images")
      .select("id, album_id, storage_path, width, height, sort_order, created_at")
      .eq("album_id", albumId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    const rows = imgRows ?? [];
    const urls = await signPaths(rows.map((r) => r.storage_path));

    setImages(
      rows.map((r) => ({
        id: r.id,
        albumId: r.album_id,
        storagePath: r.storage_path,
        url: urls[r.storage_path] ?? null,
        width: r.width ?? null,
        height: r.height ?? null,
        sortOrder: r.sort_order ?? 0,
        createdAt: r.created_at,
      })),
    );

    if (albumRow) {
      setAlbum({
        id: albumRow.id,
        title: albumRow.title,
        description: albumRow.description ?? null,
        eventDate: albumRow.event_date ?? null,
        coverPath: albumRow.cover_path ?? null,
        coverUrl: null,
        sortOrder: albumRow.sort_order ?? 0,
        photoCount: rows.length,
        createdAt: albumRow.created_at,
      });
    }
    setLoading(false);
  }, [albumId]);

  useEffect(() => {
    load();
  }, [load]);

  return { album, images, loading, reload: load };
};

export const formatAlbumDate = (iso: string | null): string => {
  if (!iso) return "";
  try {
    return new Date(iso + "T00:00:00").toLocaleDateString("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
};
