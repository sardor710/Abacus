-- Restore Owner management permissions and enhance pricing rules

-- Fix Venue Policies: Allow owners to manage their own venues
DROP POLICY IF EXISTS "Admins can update venues" ON public.venues;

CREATE POLICY "Owners can update their own venues" ON public.venues
    FOR UPDATE USING (
        (owner_id = auth.uid()) OR 
        (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
    );

-- Fix Event Policies: Allow owners to manage events at their venues
DROP POLICY IF EXISTS "Admins can update events" ON public.events;

CREATE POLICY "Owners can manage events at their venues" ON public.events
    FOR ALL USING (
        (organizer_id = auth.uid()) OR
        (EXISTS (
            SELECT 1 FROM public.venues v 
            WHERE v.id = venue_id AND v.owner_id = auth.uid()
        )) OR
        (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
    );

-- Ensure owners can manage courts
DROP POLICY IF EXISTS "Owners can manage their own courts" ON public.courts;
CREATE POLICY "Owners can manage their own courts" ON public.courts
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.venues v 
            WHERE v.id = venue_id AND v.owner_id = auth.uid()
        ) OR
        (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
    );

-- Ensure owners can manage price rules
DROP POLICY IF EXISTS "Owners can manage their own price rules" ON public.price_rules;
CREATE POLICY "Owners can manage their own price rules" ON public.price_rules
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.courts c
            JOIN public.venues v ON v.id = c.venue_id
            WHERE c.id = court_id AND v.owner_id = auth.uid()
        ) OR
        (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
    );

-- Enhance price_rules to support specific dates (Optional but good for dynamic pricing)
ALTER TABLE public.price_rules ADD COLUMN IF NOT EXISTS specific_date DATE;

-- Update get_slot_price to support specific_date overrides
CREATE OR REPLACE FUNCTION get_slot_price(
    p_court_id UUID,
    p_datetime TIMESTAMPTZ
)
RETURNS DECIMAL AS $$
DECLARE
    v_price DECIMAL;
    v_base_price DECIMAL;
    v_day day_of_week;
    v_time TIME;
    v_date DATE;
BEGIN
    -- Get base price
    SELECT base_price INTO v_base_price FROM public.courts WHERE id = p_court_id;
    
    -- Get day, time, and date
    v_day := LOWER(TO_CHAR(p_datetime, 'fmday'))::day_of_week;
    v_time := p_datetime::TIME;
    v_date := p_datetime::DATE;
    
    -- Check for specific date override first
    SELECT price INTO v_price
    FROM public.price_rules
    WHERE court_id = p_court_id
    AND specific_date = v_date
    AND v_time >= start_time
    AND v_time < end_time
    AND is_active = true
    LIMIT 1;

    IF v_price IS NOT NULL THEN
        RETURN v_price;
    END IF;
    
    -- Check for recurring day-of-week rule
    SELECT price INTO v_price
    FROM public.price_rules
    WHERE court_id = p_court_id
    AND day_of_week = v_day
    AND specific_date IS NULL
    AND v_time >= start_time
    AND v_time < end_time
    AND is_active = true
    LIMIT 1;
    
    RETURN COALESCE(v_price, v_base_price);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
