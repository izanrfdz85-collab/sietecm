import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface NewsItem {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  excerpt: string | null;
  coverPath: string | null;
  coverUrl: string | null;
  body: string;
  publishedAt: string;
  status: "published" | "draft";
  views: number;
}

const SIGN_TTL = 60 * 60 * 6;
const SELECT =
  "id, title, slug, category, excerpt, cover_path, body, published_at, status, views";

export const signNewsPaths = async (paths: string[]): Promise<Record<string, string>> => {
  const map: Record<string, string> = {};
  const unique = Array.from(new Set(paths.filter(Boolean)));
  if (unique.length === 0) return map;
  const { data } = await supabase.storage.from("news").createSignedUrls(unique, SIGN_TTL);
  data?.forEach((d) => {
    if (d.path && d.signedUrl) map[d.path] = d.signedUrl;
  });
  return map;
};

type Row = Record<string, unknown>;

const mapRow = (row: Row, urls: Record<string, string>): NewsItem => {
  const coverPath = (row.cover_path as string | null) ?? null;
  return {
    id: row.id as string,
    title: row.title as string,
    slug: row.slug as string,
    category: (row.category as string | null) ?? null,
    excerpt: (row.excerpt as string | null) ?? null,
    coverPath,
    coverUrl: coverPath ? urls[coverPath] ?? null : null,
    body: (row.body as string | null) ?? "",
    publishedAt: row.published_at as string,
    status: ((row.status as string) === "published" ? "published" : "draft"),
    views: (row.views as number) ?? 0,
  };
};

/** Noticias publicadas para la web pública. Con `all` incluye borradores (panel). */
export const useNews = (options: { all?: boolean } = {}) => {
  const { all = false } = options;
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    let query = supabase.from("news").select(SELECT);
    if (!all) query = query.eq("status", "published");
    const { data } = await query.order("published_at", { ascending: false });
    const rows = (data ?? []) as Row[];
    const urls = await signNewsPaths(rows.map((r) => (r.cover_path as string) ?? ""));
    setNews(rows.map((r) => mapRow(r, urls)));
    setLoading(false);
  }, [all]);

  useEffect(() => {
    load();
  }, [load]);

  return { news, loading, reload: load };
};

export const useNewsArticle = (slug: string | undefined) => {
  const [article, setArticle] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("news")
        .select(SELECT)
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      if (!active) return;
      if (!data) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const row = data as Row;
      const urls = await signNewsPaths([(row.cover_path as string) ?? ""]);
      if (!active) return;
      setArticle(mapRow(row, urls));
      setLoading(false);
    };
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  return { article, loading, notFound };
};

export const formatNewsDate = (iso: string): string => {
  try {
    return new Date(iso).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

export const uploadNewsImage = async (file: File): Promise<string> => {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("news").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;
  return path;
};

export const newsSlug = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || `noticia-${Date.now()}`;
