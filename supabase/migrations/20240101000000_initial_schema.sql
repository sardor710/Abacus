-- Actra Sports Platform - Initial Schema Migration
-- This migration creates all core tables with proper relationships and RLS policies

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE user_role AS ENUM ('athlete', 'owner', 'admin');
CREATE TYPE skill_level AS ENUM ('beginner', 'intermediate', 'advanced', 'professional');
CREATE TYPE sport_type AS ENUM ('football', 'basketball', 'tennis', 'volleyball', 'badminton', 'table_tennis', 'swimming', 'gym', 'other');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed');
CREATE TYPE match_status AS ENUM ('open', 'full', 'cancelled', 'completed');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'refunded', 'pay_on_arrival');
CREATE TYPE venue_status AS ENUM ('pending', 'approved', 'rejected', 'suspended');
CREATE TYPE day_of_week AS ENUM ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');

-- ============================================
-- PROFILES TABLE
-- ============================================

CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    role user_role NOT NULL DEFAULT 'athlete',
    favorite_sports sport_type[] DEFAULT '{}',
    skill_level skill_level DEFAULT 'beginner',
    city TEXT,
    phone TEXT,
    bio TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- VENUES TABLE
-- ============================================

CREATE TABLE public.venues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    address TEXT NOT NULL,
    location GEOGRAPHY(POINT, 4326),
    images TEXT[] DEFAULT '{}',
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status venue_status NOT NULL DEFAULT 'pending',
    amenities TEXT[] DEFAULT '{}',
    opening_time TIME NOT NULL DEFAULT '06:00',
    closing_time TIME NOT NULL DEFAULT '23:00',
    contact_phone TEXT,
    contact_email TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- COURTS TABLE
-- ============================================

CREATE TABLE public.courts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    sport_type sport_type NOT NULL,
    base_price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    capacity INTEGER DEFAULT 1,
    is_indoor BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- PRICE RULES TABLE (Dynamic Pricing)
-- ============================================

CREATE TABLE public.price_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    court_id UUID NOT NULL REFERENCES public.courts(id) ON DELETE CASCADE,
    day_of_week day_of_week NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT valid_time_range CHECK (start_time < end_time)
);

-- ============================================
-- BOOKINGS TABLE
-- ============================================

CREATE TABLE public.bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    court_id UUID NOT NULL REFERENCES public.courts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    status booking_status NOT NULL DEFAULT 'pending',
    payment_status payment_status NOT NULL DEFAULT 'pending',
    stripe_payment_id TEXT,
    is_walk_in BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT valid_booking_time CHECK (start_time < end_time)
);

-- Index for preventing double bookings
CREATE INDEX idx_bookings_court_time ON public.bookings(court_id, start_time, end_time) 
WHERE status NOT IN ('cancelled');

-- ============================================
-- MATCHES TABLE (Matchmaking)
-- ============================================

CREATE TABLE public.matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    venue_id UUID REFERENCES public.venues(id) ON DELETE SET NULL,
    sport sport_type NOT NULL,
    skill_required skill_level NOT NULL DEFAULT 'beginner',
    max_players INTEGER NOT NULL DEFAULT 2,
    current_players INTEGER NOT NULL DEFAULT 1,
    date_time TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 60,
    status match_status NOT NULL DEFAULT 'open',
    description TEXT,
    is_private BOOLEAN DEFAULT false,
    fee_per_player DECIMAL(10, 2) DEFAULT 0,
    location_text TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- MATCH PARTICIPANTS TABLE
-- ============================================

CREATE TABLE public.match_participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status TEXT NOT NULL DEFAULT 'confirmed',
    UNIQUE(match_id, user_id)
);

-- ============================================
-- EVENTS TABLE
-- ============================================

CREATE TABLE public.events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    venue_id UUID REFERENCES public.venues(id) ON DELETE SET NULL,
    organizer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    fee DECIMAL(10, 2) DEFAULT 0,
    capacity INTEGER,
    current_registrations INTEGER DEFAULT 0,
    banner_url TEXT,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    registration_deadline TIMESTAMPTZ,
    sport_type sport_type,
    is_published BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- EVENT REGISTRATIONS TABLE
-- ============================================

CREATE TABLE public.event_registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    payment_status payment_status DEFAULT 'pending',
    UNIQUE(event_id, user_id)
);

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================

CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    data JSONB DEFAULT '{}',
    read BOOLEAN NOT NULL DEFAULT false,
    type TEXT DEFAULT 'general',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- HERO ADS TABLE (Admin-managed banners)
-- ============================================

CREATE TABLE public.hero_ads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    image_url TEXT NOT NULL,
    link_url TEXT,
    link_type TEXT DEFAULT 'external', -- 'external', 'venue', 'event', 'match'
    link_id UUID,
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- CHAT MESSAGES TABLE (Real-time chat)
-- ============================================

CREATE TABLE public.chat_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID REFERENCES public.matches(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- FAVORITES TABLE
-- ============================================

CREATE TABLE public.favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    venue_id UUID REFERENCES public.venues(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, venue_id)
);

-- ============================================
-- REVIEWS TABLE
-- ============================================

CREATE TABLE public.reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, venue_id)
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_city ON public.profiles(city);
CREATE INDEX idx_venues_owner ON public.venues(owner_id);
CREATE INDEX idx_venues_status ON public.venues(status);
CREATE INDEX idx_venues_location ON public.venues USING GIST(location);
CREATE INDEX idx_courts_venue ON public.courts(venue_id);
CREATE INDEX idx_courts_sport ON public.courts(sport_type);
CREATE INDEX idx_bookings_user ON public.bookings(user_id);
CREATE INDEX idx_bookings_status ON public.bookings(status);
CREATE INDEX idx_bookings_date ON public.bookings(start_time);
CREATE INDEX idx_matches_creator ON public.matches(creator_id);
CREATE INDEX idx_matches_status ON public.matches(status);
CREATE INDEX idx_matches_datetime ON public.matches(date_time);
CREATE INDEX idx_matches_sport ON public.matches(sport);
CREATE INDEX idx_notifications_user ON public.notifications(user_id);
CREATE INDEX idx_notifications_read ON public.notifications(user_id, read);
CREATE INDEX idx_chat_messages_match ON public.chat_messages(match_id);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function to check for booking conflicts
CREATE OR REPLACE FUNCTION check_booking_conflict(
    p_court_id UUID,
    p_start_time TIMESTAMPTZ,
    p_end_time TIMESTAMPTZ,
    p_exclude_booking_id UUID DEFAULT NULL
)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.bookings
        WHERE court_id = p_court_id
        AND status NOT IN ('cancelled')
        AND (p_exclude_booking_id IS NULL OR id != p_exclude_booking_id)
        AND (
            (start_time, end_time) OVERLAPS (p_start_time, p_end_time)
        )
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get price for a specific time slot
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
BEGIN
    -- Get base price
    SELECT base_price INTO v_base_price FROM public.courts WHERE id = p_court_id;
    
    -- Get day and time
    v_day := LOWER(TO_CHAR(p_datetime, 'fmday'))::day_of_week;
    v_time := p_datetime::TIME;
    
    -- Check for special price rule
    SELECT price INTO v_price
    FROM public.price_rules
    WHERE court_id = p_court_id
    AND day_of_week = v_day
    AND v_time >= start_time
    AND v_time < end_time
    AND is_active = true
    LIMIT 1;
    
    RETURN COALESCE(v_price, v_base_price);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate booking total price
CREATE OR REPLACE FUNCTION calculate_booking_price(
    p_court_id UUID,
    p_start_time TIMESTAMPTZ,
    p_end_time TIMESTAMPTZ
)
RETURNS DECIMAL AS $$
DECLARE
    v_total DECIMAL := 0;
    v_current TIMESTAMPTZ := p_start_time;
BEGIN
    -- Calculate price for each hour
    WHILE v_current < p_end_time LOOP
        v_total := v_total + get_slot_price(p_court_id, v_current);
        v_current := v_current + INTERVAL '1 hour';
    END LOOP;
    
    RETURN v_total;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update match player count
CREATE OR REPLACE FUNCTION update_match_player_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.matches
        SET current_players = current_players + 1,
            status = CASE WHEN current_players + 1 >= max_players THEN 'full'::match_status ELSE status END
        WHERE id = NEW.match_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.matches
        SET current_players = current_players - 1,
            status = CASE WHEN status = 'full' THEN 'open'::match_status ELSE status END
        WHERE id = OLD.match_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_match_player_count
AFTER INSERT OR DELETE ON public.match_participants
FOR EACH ROW EXECUTE FUNCTION update_match_player_count();

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, avatar_url, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        NEW.raw_user_meta_data->>'avatar_url',
        'athlete'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_venues_updated_at BEFORE UPDATE ON public.venues FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_courts_updated_at BEFORE UPDATE ON public.courts FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_price_rules_updated_at BEFORE UPDATE ON public.price_rules FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON public.matches FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_hero_ads_updated_at BEFORE UPDATE ON public.hero_ads FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON public.reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles
    FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Venues policies
CREATE POLICY "Approved venues are viewable by everyone" ON public.venues
    FOR SELECT USING (status = 'approved' OR owner_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

CREATE POLICY "Owners can create venues" ON public.venues
    FOR INSERT WITH CHECK (auth.uid() = owner_id AND EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('owner', 'admin')
    ));

CREATE POLICY "Owners can update their own venues" ON public.venues
    FOR UPDATE USING (owner_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

CREATE POLICY "Admins can delete venues" ON public.venues
    FOR DELETE USING (EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

-- Courts policies
CREATE POLICY "Courts of approved venues are viewable" ON public.courts
    FOR SELECT USING (EXISTS (
        SELECT 1 FROM public.venues v WHERE v.id = venue_id AND (v.status = 'approved' OR v.owner_id = auth.uid())
    ) OR EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

CREATE POLICY "Venue owners can manage their courts" ON public.courts
    FOR ALL USING (EXISTS (
        SELECT 1 FROM public.venues v WHERE v.id = venue_id AND v.owner_id = auth.uid()
    ) OR EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

-- Price rules policies
CREATE POLICY "Price rules are viewable for accessible courts" ON public.price_rules
    FOR SELECT USING (EXISTS (
        SELECT 1 FROM public.courts c
        JOIN public.venues v ON v.id = c.venue_id
        WHERE c.id = court_id AND (v.status = 'approved' OR v.owner_id = auth.uid())
    ) OR EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

CREATE POLICY "Venue owners can manage price rules" ON public.price_rules
    FOR ALL USING (EXISTS (
        SELECT 1 FROM public.courts c
        JOIN public.venues v ON v.id = c.venue_id
        WHERE c.id = court_id AND v.owner_id = auth.uid()
    ) OR EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

-- Bookings policies
CREATE POLICY "Users can view their own bookings" ON public.bookings
    FOR SELECT USING (
        user_id = auth.uid() 
        OR EXISTS (
            SELECT 1 FROM public.courts c
            JOIN public.venues v ON v.id = c.venue_id
            WHERE c.id = court_id AND v.owner_id = auth.uid()
        )
        OR EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Users can create bookings" ON public.bookings
    FOR INSERT WITH CHECK (auth.uid() = user_id OR (
        is_walk_in = true AND EXISTS (
            SELECT 1 FROM public.courts c
            JOIN public.venues v ON v.id = c.venue_id
            WHERE c.id = court_id AND v.owner_id = auth.uid()
        )
    ));

CREATE POLICY "Users can update their own bookings" ON public.bookings
    FOR UPDATE USING (
        user_id = auth.uid() 
        OR EXISTS (
            SELECT 1 FROM public.courts c
            JOIN public.venues v ON v.id = c.venue_id
            WHERE c.id = court_id AND v.owner_id = auth.uid()
        )
        OR EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Matches policies
CREATE POLICY "Open matches are viewable by everyone" ON public.matches
    FOR SELECT USING (
        status IN ('open', 'full') AND is_private = false
        OR creator_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.match_participants WHERE match_id = id AND user_id = auth.uid()
        )
        OR EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Users can create matches" ON public.matches
    FOR INSERT WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update their matches" ON public.matches
    FOR UPDATE USING (creator_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

CREATE POLICY "Creators can delete their matches" ON public.matches
    FOR DELETE USING (creator_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

-- Match participants policies
CREATE POLICY "Match participants are viewable" ON public.match_participants
    FOR SELECT USING (true);

CREATE POLICY "Users can join matches" ON public.match_participants
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave matches" ON public.match_participants
    FOR DELETE USING (user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.matches WHERE id = match_id AND creator_id = auth.uid()
    ));

-- Events policies
CREATE POLICY "Published events are viewable" ON public.events
    FOR SELECT USING (
        is_published = true 
        OR organizer_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Owners and admins can create events" ON public.events
    FOR INSERT WITH CHECK (EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('owner', 'admin')
    ));

CREATE POLICY "Organizers can update their events" ON public.events
    FOR UPDATE USING (organizer_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

-- Event registrations policies
CREATE POLICY "Users can view their registrations" ON public.event_registrations
    FOR SELECT USING (
        user_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.events WHERE id = event_id AND organizer_id = auth.uid()
        )
        OR EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Users can register for events" ON public.event_registrations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can cancel their registration" ON public.event_registrations
    FOR DELETE USING (user_id = auth.uid());

-- Notifications policies
CREATE POLICY "Users can view their own notifications" ON public.notifications
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "System can create notifications" ON public.notifications
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own notifications" ON public.notifications
    FOR UPDATE USING (user_id = auth.uid());

-- Hero ads policies
CREATE POLICY "Active hero ads are viewable by everyone" ON public.hero_ads
    FOR SELECT USING (
        (is_active = true AND (start_date IS NULL OR start_date <= NOW()) AND (end_date IS NULL OR end_date >= NOW()))
        OR EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can manage hero ads" ON public.hero_ads
    FOR ALL USING (EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    ));

-- Chat messages policies
CREATE POLICY "Match participants can view chat" ON public.chat_messages
    FOR SELECT USING (EXISTS (
        SELECT 1 FROM public.match_participants WHERE match_id = chat_messages.match_id AND user_id = auth.uid()
    ) OR EXISTS (
        SELECT 1 FROM public.matches WHERE id = chat_messages.match_id AND creator_id = auth.uid()
    ));

CREATE POLICY "Match participants can send messages" ON public.chat_messages
    FOR INSERT WITH CHECK (
        auth.uid() = sender_id AND (
            EXISTS (
                SELECT 1 FROM public.match_participants WHERE match_id = chat_messages.match_id AND user_id = auth.uid()
            ) OR EXISTS (
                SELECT 1 FROM public.matches WHERE id = chat_messages.match_id AND creator_id = auth.uid()
            )
        )
    );

-- Favorites policies
CREATE POLICY "Users can view their favorites" ON public.favorites
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can add favorites" ON public.favorites
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove favorites" ON public.favorites
    FOR DELETE USING (user_id = auth.uid());

-- Reviews policies
CREATE POLICY "Reviews are viewable by everyone" ON public.reviews
    FOR SELECT USING (true);

CREATE POLICY "Users can create reviews" ON public.reviews
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reviews" ON public.reviews
    FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own reviews" ON public.reviews
    FOR DELETE USING (user_id = auth.uid());

-- ============================================
-- STORAGE BUCKETS
-- ============================================

INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('venues', 'venues', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('events', 'events', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('hero-ads', 'hero-ads', true);

-- Storage policies
CREATE POLICY "Avatar images are publicly accessible" ON storage.objects
    FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'avatars' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can update their own avatar" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'avatars' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Venue images are publicly accessible" ON storage.objects
    FOR SELECT USING (bucket_id = 'venues');

CREATE POLICY "Venue owners can upload venue images" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'venues' AND
        EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('owner', 'admin')
        )
    );

CREATE POLICY "Event banners are publicly accessible" ON storage.objects
    FOR SELECT USING (bucket_id = 'events');

CREATE POLICY "Event organizers can upload banners" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'events' AND
        EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('owner', 'admin')
        )
    );

CREATE POLICY "Hero ad images are publicly accessible" ON storage.objects
    FOR SELECT USING (bucket_id = 'hero-ads');

CREATE POLICY "Admins can manage hero ad images" ON storage.objects
    FOR ALL USING (
        bucket_id = 'hero-ads' AND
        EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ============================================
-- REALTIME SUBSCRIPTIONS
-- ============================================

-- Enable realtime for notifications and chat
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.match_participants;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;











