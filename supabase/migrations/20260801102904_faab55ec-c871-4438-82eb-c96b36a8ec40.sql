-- HERO SLIDES
CREATE TABLE public.hero_slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  badge text,
  title text NOT NULL,
  subtitle text,
  image_path text,
  image_url text,
  primary_label text,
  primary_href text,
  secondary_label text,
  secondary_href text,
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.hero_slides TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hero_slides TO authenticated;
GRANT ALL ON public.hero_slides TO service_role;
ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;
CREATE POLICY "hero_slides public read" ON public.hero_slides FOR SELECT USING (true);
CREATE POLICY "hero_slides admin write" ON public.hero_slides FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- CATEGORIES
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "categories public read" ON public.categories FOR SELECT USING (true);
CREATE POLICY "categories admin write" ON public.categories FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- SITE SETTINGS (key/value)
CREATE TABLE public.site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "site_settings public read" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "site_settings admin write" ON public.site_settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- updated_at triggers
CREATE TRIGGER update_hero_slides_updated_at BEFORE UPDATE ON public.hero_slides
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed categories from existing videos
INSERT INTO public.categories (name, slug, sort_order)
SELECT DISTINCT v.category,
       lower(regexp_replace(v.category, '[^a-zA-Z0-9]+', '-', 'g')),
       0
FROM public.videos v
WHERE v.category IS NOT NULL AND btrim(v.category) <> ''
ON CONFLICT (name) DO NOTHING;

-- Seed default settings
INSERT INTO public.site_settings (key, value) VALUES
  ('general', '{"siteName":"CuencasTV","tagline":"Tu canal de televisión de las Cuencas. Entretenimiento, noticias y mucho más.","logoUrl":null,"contactEmail":"contactosmramedia@gmail.com","contactPhone":"","contactAddress":""}'::jsonb),
  ('social', '{"instagram":"","facebook":"","youtube":"https://youtube.com/@cuencasmedia","tiktok":""}'::jsonb),
  ('live', '{"isLive":true,"embedUrl":"https://player.twitch.tv/?channel=casmedia_","offlineMessage":"Ahora mismo no hay emisión en directo.","schedule":[]}'::jsonb),
  ('legal', '{"avisoLegal":"","privacidad":"","cookies":""}'::jsonb),
  ('appearance', '{"emptyVideos":"Todavía no hay vídeos disponibles.","emptyAlbums":"Todavía no hay álbumes disponibles.","notFoundTitle":"Página no encontrada","notFoundText":"La página que buscas no existe o ha cambiado de sitio.","notFoundImageUrl":null}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- Storage policies for the public site-assets bucket
CREATE POLICY "site-assets public read" ON storage.objects FOR SELECT
  USING (bucket_id = 'site-assets');
CREATE POLICY "site-assets admin insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'site-assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "site-assets admin update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'site-assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "site-assets admin delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'site-assets' AND public.has_role(auth.uid(), 'admin'));