import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Category {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
}

export const CATEGORIES_QUERY_KEY = ["categories"] as const;

export const slugify = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "categoria";

export const useCategories = () => {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: CATEGORIES_QUERY_KEY,
    staleTime: 60 * 1000,
    queryFn: async (): Promise<Category[]> => {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, slug, sort_order")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return (data ?? []).map((row) => ({
        id: row.id,
        name: row.name,
        slug: row.slug,
        sortOrder: row.sort_order ?? 0,
      }));
    },
  });

  return {
    categories: query.data ?? [],
    loading: query.isLoading,
    error: query.error as Error | null,
    refetch: query.refetch,
    invalidate: () => qc.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY }),
  };
};
