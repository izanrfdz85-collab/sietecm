import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_THEME, type ThemeSettings } from "@/lib/theme";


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
  /** Dirección HLS (.m3u8): si se rellena, el directo se ve en el reproductor propio de la web. */
  hlsUrl: string;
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

export interface PageContent {
  title: string;
  intro: string;
  body: string;
  successTitle: string;
  successText: string;
  buttonLabel: string;
}

export interface PagesSettings {
  sobreNosotros: PageContent;
  trabaja: PageContent;
  publicidad: PageContent;
  contacto: PageContent;
  avisoLegal: PageContent;
  privacidad: PageContent;
  cookies: PageContent;
}

export interface SiteSettings {
  general: GeneralSettings;
  social: SocialSettings;
  live: LiveSettings;
  legal: LegalSettings;
  appearance: AppearanceSettings;
  theme: ThemeSettings;
  pages: PagesSettings;
}

const page = (p: Partial<PageContent>): PageContent => ({
  title: "",
  intro: "",
  body: "",
  successTitle: "¡Recibido!",
  successText: "Nos pondremos en contacto contigo lo antes posible.",
  buttonLabel: "Enviar",
  ...p,
});

export const DEFAULT_PAGES: PagesSettings = {
  sobreNosotros: page({
    title: "Sobre nosotros",
    intro:
      "LaSiete es el canal de televisión de referencia en las Cuencas Mineras de Asturias.",
    body: "Nacimos con la vocación de dar voz a nuestra comarca, contando las historias que nos importan y acercando la actualidad local a todos los hogares.\n\nNuestro equipo está formado por profesionales comprometidos con el periodismo de proximidad, la cultura y el entretenimiento de calidad.\n\nCreemos en el poder de la televisión local como herramienta de cohesión social y desarrollo cultural.",
  }),
  trabaja: page({
    title: "Trabaja con nosotros",
    intro:
      "¿Te gustaría formar parte del equipo de LaSiete? Envíanos tus datos y cuéntanos qué puedes aportar.",
    successTitle: "¡Solicitud recibida!",
    successText:
      "Revisaremos tu perfil y nos pondremos en contacto contigo si encajas en alguna vacante.",
    buttonLabel: "Enviar candidatura",
  }),
  publicidad: page({
    title: "Publicidad",
    intro:
      "Anuncia tu empresa en LaSiete de forma totalmente gratuita y llega a miles de espectadores en las Cuencas. Cuéntanos tu proyecto y te preparamos una propuesta a medida.",
    successTitle: "¡Solicitud recibida!",
    successText: "Nuestro equipo comercial se pondrá en contacto contigo en breve.",
    buttonLabel: "Solicitar información",
  }),
  contacto: page({
    title: "Contacto",
    intro:
      "¿Tienes alguna consulta, sugerencia o quieres ponerte en contacto con nosotros? Rellena el formulario y te responderemos lo antes posible.",
    successTitle: "¡Mensaje enviado!",
    successText: "Gracias por contactar con LaSiete. Te responderemos pronto.",
    buttonLabel: "Enviar mensaje",
  }),
  avisoLegal: page({
    title: "Aviso legal",
    body: "En cumplimiento de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa que este sitio web es propiedad de LaSiete.\n\nTodos los contenidos de este sitio web, incluyendo textos, fotografías, gráficos, imágenes, iconos, tecnología y software, así como su diseño gráfico y códigos fuente, constituyen una obra cuya propiedad pertenece a LaSiete.\n\nLaSiete no se hace responsable de los daños y perjuicios que pudieran derivarse del uso de la información contenida en esta web.",
  }),
  privacidad: page({
    title: "Política de privacidad",
    body: "En LaSiete tratamos los datos personales que nos facilitas con la única finalidad de atender tu solicitud.\n\nNo cedemos tus datos a terceros salvo obligación legal. Puedes ejercer tus derechos de acceso, rectificación y supresión escribiéndonos a nuestro email de contacto.",
  }),
  cookies: page({
    title: "Política de cookies",
    body: "Este sitio web utiliza cookies técnicas necesarias para su funcionamiento y, en su caso, cookies de terceros derivadas de los reproductores de vídeo integrados.\n\nPuedes configurar o bloquear las cookies desde las opciones de tu navegador.",
  }),
};


export const DEFAULT_SETTINGS: SiteSettings = {
  general: {
    siteName: "LaSiete",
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
    hlsUrl: "",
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
  pages: DEFAULT_PAGES,
  theme: DEFAULT_THEME,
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
        theme: merge(DEFAULT_THEME, map.get("theme")),
        pages: (() => {
          const incoming = (map.get("pages") ?? {}) as Partial<PagesSettings>;
          const keys = Object.keys(DEFAULT_PAGES) as (keyof PagesSettings)[];
          return Object.fromEntries(
            keys.map((k) => [k, merge(DEFAULT_PAGES[k], incoming?.[k])]),
          ) as unknown as PagesSettings;
        })(),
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
