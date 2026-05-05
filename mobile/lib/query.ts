import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes (formerly cacheTime)
      retry: 2,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

// Query keys factory for type safety and consistency
export const queryKeys = {
  // Profiles
  profiles: {
    all: ['profiles'] as const,
    byId: (id: string) => ['profiles', id] as const,
  },
  
  // Venues
  venues: {
    all: ['venues'] as const,
    list: (filters?: Record<string, unknown>) => ['venues', 'list', filters] as const,
    detail: (id: string) => ['venues', 'detail', id] as const,
    courts: (venueId: string) => ['venues', venueId, 'courts'] as const,
    myVenues: ['venues', 'my'] as const,
  },
  
  // Courts
  courts: {
    all: ['courts'] as const,
    byId: (id: string) => ['courts', id] as const,
    slots: (courtId: string, date: string) => ['courts', courtId, 'slots', date] as const,
    priceRules: (courtId: string) => ['courts', courtId, 'priceRules'] as const,
  },
  
  // Bookings
  bookings: {
    all: ['bookings'] as const,
    list: (filters?: Record<string, unknown>) => ['bookings', 'list', filters] as const,
    detail: (id: string) => ['bookings', 'detail', id] as const,
    byUser: (userId: string) => ['bookings', 'user', userId] as const,
    byCourt: (courtId: string, date: string) => ['bookings', 'court', courtId, date] as const,
  },
  
  // Matches
  matches: {
    all: ['matches'] as const,
    list: (filters?: Record<string, unknown>) => ['matches', 'list', filters] as const,
    detail: (id: string) => ['matches', 'detail', id] as const,
    participants: (matchId: string) => ['matches', matchId, 'participants'] as const,
    chat: (matchId: string) => ['matches', matchId, 'chat'] as const,
  },
  
  // Events
  events: {
    all: ['events'] as const,
    list: (filters?: Record<string, unknown>) => ['events', 'list', filters] as const,
    detail: (id: string) => ['events', 'detail', id] as const,
  },
  
  // Notifications
  notifications: {
    all: ['notifications'] as const,
    unread: ['notifications', 'unread'] as const,
  },
  
  // Hero Ads
  heroAds: {
    active: ['heroAds', 'active'] as const,
  },
  
  // Favorites
  favorites: {
    all: ['favorites'] as const,
    venues: ['favorites', 'venues'] as const,
  },
  
  // Reviews
  reviews: {
    byVenue: (venueId: string) => ['reviews', 'venue', venueId] as const,
  },
  
  // Analytics (Owner)
  analytics: {
    venue: (venueId: string) => ['analytics', 'venue', venueId] as const,
    revenue: (venueId: string, period: string) => ['analytics', 'venue', venueId, 'revenue', period] as const,
    occupancy: (venueId: string) => ['analytics', 'venue', venueId, 'occupancy'] as const,
  },
} as const;











