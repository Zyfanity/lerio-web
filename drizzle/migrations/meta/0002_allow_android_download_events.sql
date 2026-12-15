DROP POLICY "Anyone can record download events" ON public.download_events;

CREATE POLICY "Anyone can record download events"
ON public.download_events
FOR INSERT
TO anon, authenticated
WITH CHECK (platform IN ('windows', 'macos', 'silicon', 'intel', 'android'));
