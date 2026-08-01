import { supabase } from "@/integrations/supabase/client";

export const SITE_ASSETS_BUCKET = "site-assets";

/** Devuelve una URL firmada para un archivo del almacén de imágenes del sitio. */
export const signSiteAsset = async (path: string | null | undefined): Promise<string | null> => {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  const { data } = await supabase.storage
    .from(SITE_ASSETS_BUCKET)
    .createSignedUrl(path, 60 * 60 * 24 * 7);
  return data?.signedUrl ?? null;
};

/** Sube un archivo al almacén del sitio y devuelve su ruta interna. */
export const uploadSiteAsset = async (file: File, folder: string): Promise<string> => {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(SITE_ASSETS_BUCKET)
    .upload(path, file, { cacheControl: "3600", upsert: false });
  if (error) throw error;
  return path;
};
