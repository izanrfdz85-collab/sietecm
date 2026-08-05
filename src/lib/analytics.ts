import { supabase } from "@/integrations/supabase/client";

export type TrafficSource = "direct" | "search" | "social" | "referral";

const SEARCH = ["google.", "bing.", "duckduckgo.", "yahoo.", "ecosia.", "search.brave"];
const SOCIAL = [
  "facebook.",
  "instagram.",
  "t.co",
  "twitter.",
  "x.com",
  "tiktok.",
  "youtube.",
  "whatsapp",
  "linkedin.",
  "telegram",
];

export const detectSource = (referrer: string, host: string): TrafficSource => {
  if (!referrer) return "direct";
  try {
    const ref = new URL(referrer);
    if (ref.host === host) return "direct";
    const h = ref.host.toLowerCase();
    if (SEARCH.some((s) => h.includes(s))) return "search";
    if (SOCIAL.some((s) => h.includes(s))) return "social";
    return "referral";
  } catch {
    return "direct";
  }
};

/** Registra una visita. Nunca lanza: la analítica no debe romper la web. */
export const trackView = async (options: {
  path?: string;
  contentType?: "video" | "album" | "news" | "page";
  contentId?: string | null;
}) => {
  try {
    const path = options.path ?? window.location.pathname;
    const source = detectSource(document.referrer || "", window.location.host);
    await supabase.from("page_views").insert({
      path,
      content_type: options.contentType ?? "page",
      content_id: options.contentId ?? null,
      source,
    });
  } catch {
    /* silencioso */
  }
};

/** Suma una visualización al contenido y registra la visita. */
export const trackContentView = async (
  kind: "video" | "album" | "news",
  id: string,
  path?: string,
) => {
  const fn =
    kind === "video"
      ? "increment_video_views"
      : kind === "album"
        ? "increment_album_views"
        : "increment_news_views";
  try {
    await supabase.rpc(fn as never, { _id: id } as never);
  } catch {
    /* silencioso */
  }
  await trackView({ path, contentType: kind, contentId: id });
};
