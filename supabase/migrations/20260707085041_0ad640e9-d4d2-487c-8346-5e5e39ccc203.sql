ALTER TABLE public.videos ALTER COLUMN storage_path DROP NOT NULL;
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS youtube_id text;