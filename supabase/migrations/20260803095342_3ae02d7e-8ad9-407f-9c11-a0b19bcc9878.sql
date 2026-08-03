CREATE TABLE public.audios (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  artist text,
  category text,
  description text,
  storage_path text,
  cover_path text,
  media_kind text NOT NULL DEFAULT 'audio',
  duration_seconds integer,
  featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  uploaded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.audios TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.audios TO authenticated;
GRANT ALL ON public.audios TO service_role;

ALTER TABLE public.audios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view audios" ON public.audios FOR SELECT USING (true);
CREATE POLICY "Admins can insert audios" ON public.audios FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update audios" ON public.audios FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete audios" ON public.audios FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can read audio files" ON storage.objects FOR SELECT USING (bucket_id = 'audios');
CREATE POLICY "Admins can upload audio files" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'audios' AND has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update audio files" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'audios' AND has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete audio files" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'audios' AND has_role(auth.uid(), 'admin'::app_role));