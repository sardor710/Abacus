CREATE EXTENSION IF NOT EXISTS postgis;

DROP POLICY IF EXISTS "Courts of approved venues are viewable" ON public.courts;

CREATE POLICY "Courts of approved venues are viewable" ON public.courts
FOR SELECT
USING (
  (
    EXISTS (
      SELECT 1 FROM public.venues v
      WHERE v.id = courts.venue_id AND v.status = 'approved'::venue_status
    )
    AND courts.is_active = true
  )
  OR 
  (
    EXISTS (
      SELECT 1 FROM public.venues v
      WHERE v.id = courts.venue_id AND v.owner_id = auth.uid()
    )
  )
  OR 
  (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'::user_role
    )
  )
);
