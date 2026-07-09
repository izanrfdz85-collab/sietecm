ALTER TABLE public.videos
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false;