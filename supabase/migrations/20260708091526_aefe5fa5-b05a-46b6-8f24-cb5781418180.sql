ALTER TABLE public.videos
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS duration_seconds integer;

UPDATE public.videos
SET sort_order = sub.rn
FROM (
  SELECT id, row_number() OVER (ORDER BY created_at DESC) AS rn
  FROM public.videos
) sub
WHERE public.videos.id = sub.id AND public.videos.sort_order = 0;