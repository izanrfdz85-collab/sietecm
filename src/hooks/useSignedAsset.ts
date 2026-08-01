import { useQuery } from "@tanstack/react-query";
import { signSiteAsset } from "@/lib/siteAssets";

/** Resuelve una ruta del almacén del sitio a una URL usable. */
export const useSignedAsset = (path: string | null | undefined) => {
  const { data } = useQuery({
    queryKey: ["site-asset", path],
    enabled: !!path,
    staleTime: 60 * 60 * 1000,
    queryFn: () => signSiteAsset(path),
  });
  return data ?? null;
};
