-- Support multiple owners/staff per venue

-- Create venue_staff table for many-to-many relationship
CREATE TABLE IF NOT EXISTS public.venue_staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'owner', -- 'owner', 'manager', 'front_desk'
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(venue_id, user_id)
);

-- Enable RLS on venue_staff
ALTER TABLE public.venue_staff ENABLE ROW LEVEL SECURITY;

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_venue_staff_venue ON public.venue_staff(venue_id);
CREATE INDEX IF NOT EXISTS idx_venue_staff_user ON public.venue_staff(user_id);

-- Migrate existing owner_id from venues to venue_staff
INSERT INTO public.venue_staff (venue_id, user_id, role)
SELECT id, owner_id, 'owner'
FROM public.venues
ON CONFLICT (venue_id, user_id) DO NOTHING;

-- Update RLS Policies to use venue_staff instead of venues.owner_id

-- 1. Venues Select Policy
DROP POLICY IF EXISTS "Approved venues are viewable by everyone" ON public.venues;
CREATE POLICY "Approved venues are viewable by everyone" ON public.venues
    FOR SELECT USING (
        status = 'approved' OR 
        EXISTS (SELECT 1 FROM public.venue_staff WHERE venue_id = public.venues.id AND user_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- 2. Venues Update Policy
DROP POLICY IF EXISTS "Owners can update their own venues" ON public.venues;
CREATE POLICY "Staff can update their venues" ON public.venues
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM public.venue_staff WHERE venue_id = public.venues.id AND user_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- 3. Courts All Policy
DROP POLICY IF EXISTS "Venue owners can manage their courts" ON public.courts;
DROP POLICY IF EXISTS "Owners can manage their own courts" ON public.courts;
CREATE POLICY "Staff can manage their courts" ON public.courts
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.venue_staff WHERE venue_id = public.courts.venue_id AND user_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- 4. Price Rules All Policy
DROP POLICY IF EXISTS "Owners can manage their own price rules" ON public.price_rules;
CREATE POLICY "Staff can manage their price rules" ON public.price_rules
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.courts c
            JOIN public.venue_staff vs ON vs.venue_id = c.venue_id
            WHERE c.id = court_id AND vs.user_id = auth.uid()
        ) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- 5. Events All Policy
DROP POLICY IF EXISTS "Owners can manage events at their venues" ON public.events;
CREATE POLICY "Staff can manage events at their venues" ON public.events
    FOR ALL USING (
        (organizer_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.venue_staff WHERE venue_id = public.events.venue_id AND user_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- 6. Venue Staff Policy (Self-management and Admin)
CREATE POLICY "Admins can manage all venue staff" ON public.venue_staff
    FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Staff can view their own assignments" ON public.venue_staff
    FOR SELECT USING (user_id = auth.uid());

-- Optional: We keep owner_id in venues for backward compatibility or as the "primary" owner, 
-- but RLS now prefers venue_staff.
