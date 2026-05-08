-- Add INSERT policy to venues to allow owners to create venues
-- And trigger to auto-assign them as staff

DROP POLICY IF EXISTS "Owners and admins can create venues" ON public.venues;
DROP POLICY IF EXISTS "Admins can create venues" ON public.venues;

CREATE POLICY "Owners and admins can create venues" ON public.venues
FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() AND profiles.role IN ('admin'::public.user_role, 'owner'::public.user_role)
    )
);

-- Ensure the creator gets added to venue_staff automatically
CREATE OR REPLACE FUNCTION public.add_venue_creator_to_staff()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.venue_staff (venue_id, user_id, role)
    VALUES (NEW.id, NEW.owner_id, 'owner')
    ON CONFLICT (venue_id, user_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_add_venue_creator_to_staff ON public.venues;
CREATE TRIGGER trg_add_venue_creator_to_staff
AFTER INSERT ON public.venues
FOR EACH ROW
EXECUTE FUNCTION public.add_venue_creator_to_staff();
