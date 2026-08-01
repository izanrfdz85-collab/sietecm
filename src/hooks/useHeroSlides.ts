import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { signSiteAsset } from "@/lib/siteAssets";

export interface HeroSlide {
  id: string;
  badge: string | null;
  title: string;
  subtitle: string | null;
  imagePath: string | null;
  imageUrl: string | null;
  resolvedImage: string | null;
  primaryLabel: string | null;
  primaryHref: string | null;
  secondaryLabel: string | null;
  secondaryHref: string | null;
  sortOrder: number;
  active: boolean;
}

export const HERO_QUERY_KEY = ["hero_slides"] as const;

const mapRow = async (row: {
  id: string;
  badge: string | null;
  title: string;
  subtitle: string | null;
  image_path: string | null;
  image_url: string | null;
  primary_label: string | null;
  primary_href: string | null;
  secondary_label: string | null;
  secondary_href: string | null;
  sort_order: number;
  active: boolean;
}): Promise<HeroSlide> => ({
  id: row.id,
  badge: row.badge,
  title: row.title,
  subtitle: row.subtitle,
  imagePath: row.image_path,
  imageUrl: row.image_url,
  resolvedImage: row.image_url || (await signSiteAsset(row.image_path)),
  primaryLabel: row.primary_label,
  primaryHref: row.primary_href,
  secondaryLabel: row.secondary_label,
  secondaryHref: row.secondary_href,
  sortOrder: row.sort_order ?? 0,
  active: row.active,
});

const SELECT =
  "id, badge, title, subtitle, image_path, image_url, primary_label, primary_href, secondary_label, secondary_href, sort_order, active";

/** Destacados del hero de la portada (solo los activos). */
export const useHeroSlides = () => {
  const query = useQuery({
    queryKey: [...HERO_QUERY_KEY, "active"],
    staleTime: 2 * 60 * 1000,
    queryFn: async (): Promise<HeroSlide[]> => {
      const { data, error } = await supabase
        .from("hero_slides")
        .select(SELECT)
        .eq("active", true)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return Promise.all((data ?? []).map(mapRow));
    },
  });

  return {
    slides: query.data ?? [],
    loading: query.isLoading,
    error: query.error as Error | null,
    refetch: query.refetch,
  };
};

/** Todos los destacados, para el panel de administración. */
export const useAllHeroSlides = () => {
  const query = useQuery({
    queryKey: [...HERO_QUERY_KEY, "all"],
    queryFn: async (): Promise<HeroSlide[]> => {
      const { data, error } = await supabase
        .from("hero_slides")
        .select(SELECT)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return Promise.all((data ?? []).map(mapRow));
    },
  });

  return {
    slides: query.data ?? [],
    loading: query.isLoading,
    error: query.error as Error | null,
    refetch: query.refetch,
  };
};
