import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface GeneralSettings {
  siteName: string;
  tagline: string;
  logoPath: string | null;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
}

export interface SocialSettings {
  instagram: string;
  facebook: string;
  youtube: string;
  tiktok: string;
}

export interface ScheduleSlot {
  time: string;
  title: string;
  category: string;
}

export interface LiveSettings {
  isLive: boolean;
  embedUrl: string;
  offlineMessage: string;
  schedule: ScheduleSlot[];
}

export interface LegalSettings {
  avisoLegal: string;
  privacidad: string;
  cookies: string;
}

export interface AppearanceSettings {
  emptyVideos: string;
  emptyAlbums: string;
  notFoundTitle: string;
  notFoundText: string;
  notFoundImagePath: string | null;
}

export interface SiteSettings {
  general: GeneralSettings;
  social: SocialSettings;
  live: LiveSettings;
  legal: LegalSettings;
  appearance: AppearanceSettings;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  general: {
    siteName: "CuencasTV",
    tagline: "Tu canal de televisión de las Cuencas. Entretenimiento, noticias y mucho más.",
    logoPath: null,
    contactEmail: "contactosmramedia@gmail.com",
    contactPhone: "",
    contactAddress: "",
  },
  social: {
    instagram: "",
    facebook: "",
    youtube: "https://youtube.com/@cuencasmedia",
    tiktok: "",
  },
  live: {
    isLive: true,
    embedUrl: "https://player.twitch.tv/?channel=casmedia_",
    offlineMessage: "Ahora mismo no hay emisión en directo.",
    schedule: [],
  },
  legal: { avisoLegal: "", privacidad: "", cookies: "" },
  appearance: {
    emptyVideos: "Todavía no hay vídeos disponibles.",
    emptyAlbums: "Todavía no hay álbumes disponibles.",
    notFoundTitle: "Página no encontrada",
    notFoundText: "La página que buscas no existe o ha cambiado de sitio.",
    notFoundImagePath: null,
  },
};

export type SettingsKey = keyof SiteSettings;

const merge = <T,>(base: T, incoming: unknown): T => {
  if (!incoming || typeof incoming !== "object") return base;
  return { ...base, ...(incoming as Partial<T>) };
};

export const SETTINGS_QUERY_KEY = ["site_settings"] as const;

export const useSiteSettings = () => {
  const query = useQuery({
    queryKey: SETTINGS_QUERY_KEY,
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<SiteSettings> => {
      const { data, error } = await supabase.from("site_settings").select("key, value");
      if (error) throw error;
      const map = new Map((data ?? []).map((row) => [row.key, row.value]));
      return {
        general: merge(DEFAULT_SETTINGS.general, map.get("general")),
        social: merge(DEFAULT_SETTINGS.social, map.get("social")),
        live: merge(DEFAULT_SETTINGS.live, map.get("live")),
        legal: merge(DEFAULT_SETTINGS.legal, map.get("legal")),
        appearance: merge(DEFAULT_SETTINGS.appearance, map.get("appearance")),
      };
    },
  });

  return {
    settings: query.data ?? DEFAULT_SETTINGS,
    loading: query.isLoading,
    error: query.error as Error | null,
    refetch: query.refetch,
  };
};

export const useSaveSetting = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ key, value }: { key: SettingsKey; value: unknown }) => {
      const { error } = await supabase
        .from("site_settings")
        .upsert({ key, value: value as never }, { onConflict: "key" });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
    },
  });
};
