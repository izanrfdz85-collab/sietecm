ALTER TABLE public.videos
  ADD COLUMN IF NOT EXISTS available_until date,
  ADD COLUMN IF NOT EXISTS expired_message text,
  ADD COLUMN IF NOT EXISTS expired_visibility text NOT NULL DEFAULT 'hidden',
  ADD COLUMN IF NOT EXISTS subtitles_path text;

ALTER TABLE public.videos
  DROP CONSTRAINT IF EXISTS videos_expired_visibility_check;

ALTER TABLE public.videos
  ADD CONSTRAINT videos_expired_visibility_check
  CHECK (expired_visibility IN ('hidden', 'badge'));