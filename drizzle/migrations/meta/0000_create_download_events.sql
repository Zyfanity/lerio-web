CREATE TABLE public.download_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL,
  downloaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.download_events TO anon, authenticated;
GRANT ALL ON public.download_events TO service_role;

ALTER TABLE public.download_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read download events"
ON public.download_events
FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Anyone can record download events"
ON public.download_events
FOR INSERT
TO anon, authenticated
WITH CHECK (platform IN ('windows', 'silicon', 'intel'));
