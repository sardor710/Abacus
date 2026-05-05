-- Enforce admin-only INSERT and UPDATE for venues and events

-- Drop old policies
DROP POLICY IF EXISTS "Owners can create venues" ON public.venues;
DROP POLICY IF EXISTS "Owners can update their own venues" ON public.venues;

-- Create new policies for venues
CREATE POLICY "Admins can create venues" ON public.venues
    FOR INSERT WITH CHECK (EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

CREATE POLICY "Admins can update venues" ON public.venues
    FOR UPDATE USING (EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

-- Drop old policies
DROP POLICY IF EXISTS "Owners and admins can create events" ON public.events;
DROP POLICY IF EXISTS "Organizers can update their events" ON public.events;

-- Create new policies for events (tournaments)
CREATE POLICY "Admins can create events" ON public.events
    FOR INSERT WITH CHECK (EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

CREATE POLICY "Admins can update events" ON public.events
    FOR UPDATE USING (EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));
