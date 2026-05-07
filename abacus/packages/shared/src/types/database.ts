/**
 * Abacus (Actra) Database Types
 * 
 * This file defines the core TypeScript interfaces and types that represent the Supabase 
 * database schema for the Abacus sports platform. It includes definitions for users, 
 * venues, bookings, matches, and other essential entities.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

/**
 * User roles within the Abacus platform
 */
export type UserRole = 'athlete' | 'owner' | 'admin'
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'professional'
export type SportType = 'football' | 'basketball' | 'tennis' | 'volleyball' | 'badminton' | 'table_tennis' | 'swimming' | 'gym' | 'other'
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed'
export type MatchStatus = 'open' | 'full' | 'cancelled' | 'completed'
export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'pay_on_arrival'
export type VenueStatus = 'pending' | 'approved' | 'rejected' | 'suspended'
export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'

/**
 * Main Database Schema Definition
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          avatar_url: string | null
          role: UserRole
          favorite_sports: SportType[]
          skill_level: SkillLevel | null
          city: string | null
          phone: string | null
          bio: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name: string
          avatar_url?: string | null
          role?: UserRole
          favorite_sports?: SportType[]
          skill_level?: SkillLevel | null
          city?: string | null
          phone?: string | null
          bio?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          avatar_url?: string | null
          role?: UserRole
          favorite_sports?: SportType[]
          skill_level?: SkillLevel | null
          city?: string | null
          phone?: string | null
          bio?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      venues: {
        Row: {
          id: string
          name: string
          description: string | null
          address: string
          location: unknown | null
          images: string[]
          owner_id: string
          status: VenueStatus
          amenities: string[]
          opening_time: string
          closing_time: string
          contact_phone: string | null
          contact_email: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          address: string
          location?: unknown | null
          images?: string[]
          owner_id: string
          status?: VenueStatus
          amenities?: string[]
          opening_time?: string
          closing_time?: string
          contact_phone?: string | null
          contact_email?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          address?: string
          location?: unknown | null
          images?: string[]
          owner_id?: string
          status?: VenueStatus
          amenities?: string[]
          opening_time?: string
          closing_time?: string
          contact_phone?: string | null
          contact_email?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      courts: {
        Row: {
          id: string
          venue_id: string
          name: string
          sport_type: SportType
          base_price: number
          description: string | null
          capacity: number
          is_indoor: boolean
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          venue_id: string
          name: string
          sport_type: SportType
          base_price: number
          description?: string | null
          capacity?: number
          is_indoor?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          venue_id?: string
          name?: string
          sport_type?: SportType
          base_price?: number
          description?: string | null
          capacity?: number
          is_indoor?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      price_rules: {
        Row: {
          id: string
          court_id: string
          day_of_week: DayOfWeek
          start_time: string
          end_time: string
          price: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          court_id: string
          day_of_week: DayOfWeek
          start_time: string
          end_time: string
          price: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          court_id?: string
          day_of_week?: DayOfWeek
          start_time?: string
          end_time?: string
          price?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      bookings: {
        Row: {
          id: string
          court_id: string
          user_id: string
          start_time: string
          end_time: string
          total_price: number
          status: BookingStatus
          payment_status: PaymentStatus
          stripe_payment_id: string | null
          is_walk_in: boolean
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          court_id: string
          user_id: string
          start_time: string
          end_time: string
          total_price: number
          status?: BookingStatus
          payment_status?: PaymentStatus
          stripe_payment_id?: string | null
          is_walk_in?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          court_id?: string
          user_id?: string
          start_time?: string
          end_time?: string
          total_price?: number
          status?: BookingStatus
          payment_status?: PaymentStatus
          stripe_payment_id?: string | null
          is_walk_in?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      matches: {
        Row: {
          id: string
          creator_id: string
          venue_id: string | null
          sport: SportType
          skill_required: SkillLevel
          max_players: number
          current_players: number
          date_time: string
          duration_minutes: number
          status: MatchStatus
          description: string | null
          is_private: boolean
          fee_per_player: number
          location_text: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          creator_id: string
          venue_id?: string | null
          sport: SportType
          skill_required?: SkillLevel
          max_players?: number
          current_players?: number
          date_time: string
          duration_minutes?: number
          status?: MatchStatus
          description?: string | null
          is_private?: boolean
          fee_per_player?: number
          location_text?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          creator_id?: string
          venue_id?: string | null
          sport?: SportType
          skill_required?: SkillLevel
          max_players?: number
          current_players?: number
          date_time?: string
          duration_minutes?: number
          status?: MatchStatus
          description?: string | null
          is_private?: boolean
          fee_per_player?: number
          location_text?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      match_participants: {
        Row: {
          id: string
          match_id: string
          user_id: string
          joined_at: string
          status: string
        }
        Insert: {
          id?: string
          match_id: string
          user_id: string
          joined_at?: string
          status?: string
        }
        Update: {
          id?: string
          match_id?: string
          user_id?: string
          joined_at?: string
          status?: string
        }
      }
      events: {
        Row: {
          id: string
          title: string
          description: string | null
          venue_id: string | null
          organizer_id: string
          fee: number
          capacity: number | null
          current_registrations: number
          banner_url: string | null
          start_date: string
          end_date: string
          registration_deadline: string | null
          sport_type: SportType | null
          is_published: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          venue_id?: string | null
          organizer_id: string
          fee?: number
          capacity?: number | null
          current_registrations?: number
          banner_url?: string | null
          start_date: string
          end_date: string
          registration_deadline?: string | null
          sport_type?: SportType | null
          is_published?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          venue_id?: string | null
          organizer_id?: string
          fee?: number
          capacity?: number | null
          current_registrations?: number
          banner_url?: string | null
          start_date?: string
          end_date?: string
          registration_deadline?: string | null
          sport_type?: SportType | null
          is_published?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      event_registrations: {
        Row: {
          id: string
          event_id: string
          user_id: string
          registered_at: string
          payment_status: PaymentStatus
        }
        Insert: {
          id?: string
          event_id: string
          user_id: string
          registered_at?: string
          payment_status?: PaymentStatus
        }
        Update: {
          id?: string
          event_id?: string
          user_id?: string
          registered_at?: string
          payment_status?: PaymentStatus
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          title: string
          body: string
          data: Json
          read: boolean
          type: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          body: string
          data?: Json
          read?: boolean
          type?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          body?: string
          data?: Json
          read?: boolean
          type?: string
          created_at?: string
        }
      }
      hero_ads: {
        Row: {
          id: string
          title: string
          image_url: string
          link_url: string | null
          link_type: string
          link_id: string | null
          is_active: boolean
          display_order: number
          start_date: string | null
          end_date: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          image_url: string
          link_url?: string | null
          link_type?: string
          link_id?: string | null
          is_active?: boolean
          display_order?: number
          start_date?: string | null
          end_date?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          image_url?: string
          link_url?: string | null
          link_type?: string
          link_id?: string | null
          is_active?: boolean
          display_order?: number
          start_date?: string | null
          end_date?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      chat_messages: {
        Row: {
          id: string
          match_id: string | null
          sender_id: string
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          match_id?: string | null
          sender_id: string
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          match_id?: string | null
          sender_id?: string
          content?: string
          created_at?: string
        }
      }
      favorites: {
        Row: {
          id: string
          user_id: string
          venue_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          venue_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          venue_id?: string | null
          created_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          user_id: string
          venue_id: string
          rating: number
          comment: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          venue_id: string
          rating: number
          comment?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          venue_id?: string
          rating?: number
          comment?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_booking_conflict: {
        Args: {
          p_court_id: string
          p_start_time: string
          p_end_time: string
          p_exclude_booking_id?: string
        }
        Returns: boolean
      }
      get_slot_price: {
        Args: {
          p_court_id: string
          p_datetime: string
        }
        Returns: number
      }
      calculate_booking_price: {
        Args: {
          p_court_id: string
          p_start_time: string
          p_end_time: string
        }
        Returns: number
      }
    }
    Enums: {
      user_role: UserRole
      skill_level: SkillLevel
      sport_type: SportType
      booking_status: BookingStatus
      match_status: MatchStatus
      payment_status: PaymentStatus
      venue_status: VenueStatus
      day_of_week: DayOfWeek
    }
  }
}

/**
 * Convenience types for database rows, inserts, and updates
 */
export type Profile = Database['public']['Tables']['profiles']['Row']
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert']
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update']

export type Venue = Database['public']['Tables']['venues']['Row']
export type VenueInsert = Database['public']['Tables']['venues']['Insert']
export type VenueUpdate = Database['public']['Tables']['venues']['Update']

export type Court = Database['public']['Tables']['courts']['Row']
export type CourtInsert = Database['public']['Tables']['courts']['Insert']
export type CourtUpdate = Database['public']['Tables']['courts']['Update']

export type PriceRule = Database['public']['Tables']['price_rules']['Row']
export type PriceRuleInsert = Database['public']['Tables']['price_rules']['Insert']
export type PriceRuleUpdate = Database['public']['Tables']['price_rules']['Update']

export type Booking = Database['public']['Tables']['bookings']['Row']
export type BookingInsert = Database['public']['Tables']['bookings']['Insert']
export type BookingUpdate = Database['public']['Tables']['bookings']['Update']

export type Match = Database['public']['Tables']['matches']['Row']
export type MatchInsert = Database['public']['Tables']['matches']['Insert']
export type MatchUpdate = Database['public']['Tables']['matches']['Update']

export type MatchParticipant = Database['public']['Tables']['match_participants']['Row']
export type Event = Database['public']['Tables']['events']['Row']
export type EventRegistration = Database['public']['Tables']['event_registrations']['Row']
export type Notification = Database['public']['Tables']['notifications']['Row']
export type HeroAd = Database['public']['Tables']['hero_ads']['Row']
export type ChatMessage = Database['public']['Tables']['chat_messages']['Row']
export type Favorite = Database['public']['Tables']['favorites']['Row']
export type Review = Database['public']['Tables']['reviews']['Row']

/**
 * Extended types including joined relations for UI consumption
 */
export interface VenueWithCourts extends Venue {
  courts: Court[]
}

export interface VenueWithOwner extends Venue {
  owner: Profile
}

export interface BookingWithDetails extends Booking {
  court: Court & { venue: Venue }
  user: Profile
}

export interface MatchWithParticipants extends Match {
  creator: Profile
  participants: (MatchParticipant & { user: Profile })[]
  venue?: Venue
}

export interface EventWithDetails extends Event {
  venue?: Venue
  organizer: Profile
}











