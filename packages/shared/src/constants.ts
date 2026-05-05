import type { SportType, SkillLevel, DayOfWeek } from './types/database'

// App Theme Colors
export const COLORS = {
  primary: '#2E6F40',
  primaryDark: '#1B3A26',
  primaryLight: '#4A9D5E',
  secondary: '#34C759',
  secondaryDark: '#248A3D',
  secondaryLight: '#6DD58C',
  background: {
    light: '#FCF8F8',
    dark: '#000000',
  },
  surface: {
    light: '#FFFFFF',
    dark: '#1C1C1E',
  },
  text: {
    light: '#000000',
    dark: '#FFFFFF',
  },
  textSecondary: {
    light: '#6B7280',
    dark: '#9CA3AF',
  },
  border: {
    light: '#E5E7EB',
    dark: '#374151',
  },
  error: '#EF4444',
  warning: '#F59E0B',
  success: '#10B981',
  info: '#3B82F6',
} as const

// Sport configurations
export const SPORTS: Record<SportType, { label: string; icon: string; color: string }> = {
  football: { label: 'Football', icon: '⚽', color: '#22C55E' },
  basketball: { label: 'Basketball', icon: '🏀', color: '#F97316' },
  tennis: { label: 'Tennis', icon: '🎾', color: '#84CC16' },
  volleyball: { label: 'Volleyball', icon: '🏐', color: '#FBBF24' },
  badminton: { label: 'Badminton', icon: '🏸', color: '#06B6D4' },
  table_tennis: { label: 'Table Tennis', icon: '🏓', color: '#EF4444' },
  swimming: { label: 'Swimming', icon: '🏊', color: '#3B82F6' },
  gym: { label: 'Gym', icon: '💪', color: '#8B5CF6' },
  other: { label: 'Other', icon: '🎯', color: '#6B7280' },
}

export const SKILL_LEVELS: Record<SkillLevel, { label: string; description: string }> = {
  beginner: { label: 'Beginner', description: 'Just getting started' },
  intermediate: { label: 'Intermediate', description: 'Know the basics well' },
  advanced: { label: 'Advanced', description: 'Highly skilled player' },
  professional: { label: 'Professional', description: 'Competitive/Pro level' },
}

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]

export const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
}

// Booking constants
export const BOOKING_SLOT_DURATION_MINUTES = 60
export const MAX_BOOKING_HOURS_AHEAD = 24 * 14 // 2 weeks
export const MIN_BOOKING_HOURS_AHEAD = 1

// Pagination
export const DEFAULT_PAGE_SIZE = 20

// Storage paths
export const STORAGE_PATHS = {
  avatars: 'avatars',
  venues: 'venues',
  events: 'events',
  heroAds: 'hero-ads',
} as const

// API endpoints (for Stripe)
export const API_ENDPOINTS = {
  createPaymentIntent: '/api/payments/create-intent',
  confirmPayment: '/api/payments/confirm',
  webhooks: '/api/webhooks/stripe',
} as const

// Supported languages
export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'uz', name: 'Uzbek', nativeName: 'O\'zbekcha' },
] as const

export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number]['code']

// App configuration
export const APP_CONFIG = {
  name: 'Actra',
  tagline: 'Your Sports Community',
  version: '1.0.0',
  supportEmail: 'support@actra.app',
  termsUrl: 'https://actra.app/terms',
  privacyUrl: 'https://actra.app/privacy',
} as const











