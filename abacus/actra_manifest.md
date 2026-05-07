# ACTRA — Project Manifest

> **Source of Truth** — Last Updated: January 2026  
> This document provides a complete, authoritative reference for the Actra sports community platform. Any AI agent or developer should use this manifest to understand the project's architecture, features, and conventions.

---

## 📋 Table of Contents

1. [Project Identity & Goals](#-project-identity--goals)
2. [Architecture](#-architecture)
3. [Technology Stack](#-technology-stack)
4. [User Roles & Access Control](#-user-roles--access-control)
5. [Core Features & Logic](#-core-features--logic)
6. [Power Features](#-power-features)
7. [Database Schema](#-database-schema)
8. [API Functions](#-api-functions)
9. [Security & Authentication](#-security--authentication)
10. [File Structure](#-file-structure)
11. [State Management](#-state-management)
12. [Internationalization](#-internationalization)
13. [Design System](#-design-system)
14. [Environment Configuration](#-environment-configuration)
15. [Development Commands](#-development-commands)
16. [Deployment](#-deployment)
17. [Business Logic Rules](#-business-logic-rules)
18. [Developer Guidelines (AI Instructions)](#-developer-guidelines-ai-instructions)
19. [Conventions & Standards](#-conventions--standards)

---

## 🎯 Project Identity & Goals

| Property | Value |
|----------|-------|
| **Project Name** | Actra |
| **Mission** | A premium sports community ecosystem for Uzbekistan, connecting athletes with venues, partners, and tournaments |
| **Version** | 1.0.0 |
| **Type** | Multi-tenant sports booking and social platform |
| **Target Regions** | Uzbekistan (Tashkent and major cities) |
| **Primary Languages** | English (en), Russian (ru), Uzbek (uz) |
| **Repository Root** | `/home/nick/projects/abacus` |
| **Support Email** | support@actra.app |
| **Admin Panel URL** | admin.actra.app |

### Vision Statement

Actra is a **production-ready MVP** for a premium sports community platform that connects:

- **Athletes** — Book venues, find match partners, join tournaments, build sports reputation
- **Venue Owners** — Manage venues, courts, dynamic pricing, walk-in bookings, track revenue
- **Admins** — Oversee platform content, users, moderation, push notifications, and analytics

---

## 🏗️ Architecture

### Monorepo Structure

```
actra/
├── mobile/           # React Native + Expo mobile app (Athletes & Owners)
├── web-admin/        # Next.js 14 admin panel (admin.actra.app)
├── supabase/         # Database schema, migrations, and configuration
├── packages/
│   └── shared/       # Shared TypeScript types, utilities, and constants
├── package.json      # Root workspace configuration
└── actra_manifest.md # This file — Source of Truth
```

### Application Flow

```mermaid
graph TB
    subgraph Clients
        M[Mobile App<br/>Athletes & Owners]
        W[Web Admin Panel<br/>admin.actra.app]
    end
    
    subgraph Backend["Supabase Backend"]
        S[Supabase API]
        DB[(PostgreSQL + PostGIS)]
        Auth[Supabase Auth]
        Storage[Supabase Storage]
        RT[Supabase Realtime]
    end
    
    M --> S
    W --> S
    S --> DB
    S --> Auth
    S --> Storage
    S --> RT
```

### Platform Distribution

| User Role | Platform | Access URL |
|-----------|----------|------------|
| Athlete | Mobile App | App Store / Play Store |
| Venue Owner | Mobile App (Owner Mode) | App Store / Play Store |
| Admin | Web Dashboard | admin.actra.app |

---

## 🛠️ Technology Stack

### Mobile App (`/mobile`)

| Technology | Purpose | Version |
|------------|---------|---------|
| React Native | Cross-platform mobile framework | Latest |
| Expo | Build toolchain & native APIs | SDK 50+ |
| TypeScript | Type-safe JavaScript | ^5.3.3 |
| Expo Router | File-based routing | Latest |
| NativeWind | Tailwind CSS for React Native | Latest |
| Zustand | Client-side state management | Latest |
| TanStack Query | Server state & caching | Latest |
| i18next | Internationalization | Latest |

### Web Admin (`/web-admin`)

| Technology | Purpose | Version |
|------------|---------|---------|
| Next.js | React framework | 14.x (App Router) |
| TypeScript | Type-safe JavaScript | ^5.3.3 |
| Tailwind CSS | Utility-first CSS | Latest |
| Shadcn/UI | Component library | Latest |
| Lucide Icons | Icon library | Latest |
| Sonner | Toast notifications | Latest |

### Backend (Supabase)

| Technology | Purpose |
|------------|---------|
| PostgreSQL | Primary database |
| PostGIS | Geospatial queries for venue locations |
| Supabase Auth | Authentication (Email & Google OAuth) |
| Supabase Realtime | Live subscriptions for chat & notifications |
| Supabase Storage | File storage (avatars, venue images, banners) |
| Row Level Security (RLS) | Fine-grained access control |

### Shared (`/packages/shared`)

| Export | Description |
|--------|-------------|
| `types/database.ts` | Auto-generated TypeScript types from Supabase |
| `constants.ts` | App-wide constants (colors, sports, configs) |
| `utils.ts` | Utility functions (date formatting, validation) |

---

## 👥 User Roles & Access Control

### Role Definitions

| Role | Platform | Access Level | Primary Use Case |
|------|----------|--------------|------------------|
| `athlete` | Mobile App | Standard user | Browse venues, book courts, find partners, join matches |
| `owner` | Mobile App (Owner Mode) | Venue manager | Manage venues, courts, pricing, walk-in bookings, revenue |
| `admin` | Web Admin Panel | Platform administrator | Global management, moderation, ads, analytics |

### Athlete (User) Permissions

| Permission | Description |
|------------|-------------|
| Create profile | Set up personal profile with skills and preferences |
| Search/book venues | Find and reserve court time slots |
| Create/join matches | Organize pickup games or join existing ones |
| Register for events | Sign up for tournaments and events |
| Chat with partners | Real-time messaging with confirmed booking/match partners |
| Rate venues/partners | 2-way rating system for trust building |

### Venue Owner Permissions

| Permission | Description |
|------------|-------------|
| Manage own venues/courts | Add, edit, configure venues and courts |
| Set dynamic price rules | Configure time-based and day-based pricing |
| Manual booking for walk-ins | Create bookings for on-site customers |
| View revenue dashboard | Track income, occupancy, and analytics |
| QR Check-in scanning | Confirm athlete arrivals via QR code |

### Admin Permissions

| Permission | Description |
|------------|-------------|
| Global user management | View, suspend, ban users across platform |
| Venue management | Approve, reject, suspend venues |
| Event management | Create, edit, manage platform events |
| Ad management | Create and manage Hero Banners on mobile |
| Moderation | Flag matches, shadow ban problematic users |
| Push notification center | Broadcast notifications by city or user type |
| System-wide analytics | Platform metrics and reporting |

### Permission Matrix

| Action | Athlete | Owner | Admin |
|--------|:-------:|:-----:|:-----:|
| View approved venues | ✅ | ✅ | ✅ |
| Create bookings | ✅ | ✅ | ✅ |
| Create matches | ✅ | ✅ | ✅ |
| Join matches | ✅ | ✅ | ✅ |
| Rate venues/partners | ✅ | ✅ | ✅ |
| Create venues | ❌ | ✅ | ✅ |
| Manage own venues | ❌ | ✅ | ✅ |
| Create walk-in bookings | ❌ | ✅ | ✅ |
| View venue analytics | ❌ | ✅ (own) | ✅ (all) |
| Scan QR check-ins | ❌ | ✅ | ✅ |
| Create events | ❌ | ✅ | ✅ |
| Manage hero ads | ❌ | ❌ | ✅ |
| Approve/reject venues | ❌ | ❌ | ✅ |
| Shadow ban users | ❌ | ❌ | ✅ |
| Broadcast push notifications | ❌ | ❌ | ✅ |
| Access web admin panel | ❌ | ❌ | ✅ |

---

## ⭐ Core Features & Logic

### A. Booking & Venue Management

| Feature | Description | Implementation |
|---------|-------------|----------------|
| **1-Hour Grid** | Bookings are made in 1-hour increments | `BOOKING_SLOT_DURATION_MINUTES = 60` |
| **Dynamic Pricing** | Price rules based on time (Prime Time) and days (Weekends) | `price_rules` table |
| **Equipment Rental** | Optional add-ons during booking (rackets, balls, etc.) | `equipment_rentals` table |
| **Check-in System** | QR Code generation for bookings; scanned by Owners to confirm arrival | `booking.qr_code`, `booking.checked_in_at` |
| **Walk-in Bookings** | Owners can create bookings for on-site customers | `booking.is_walk_in = true` |

### B. Find Match (Partner Search)

| Feature | Description | Implementation |
|---------|-------------|----------------|
| **Matchmaking** | Filter by Sport, Skill Level, Location | Search filters on `matches` |
| **Join Requests** | Creator must accept/reject requests to join | `match_participants.status = 'pending'` |
| **Skill Verification** | Users earn "Verified" badge after 5 positive ratings | `profiles.is_skill_verified` |
| **Match Expiration** | Auto-expire matches if not filled 2 hours before start | Scheduled job / trigger |
| **Private Matches** | Invite-only matches visible to creator and invitees | `matches.is_private = true` |

### C. Community & Trust

| Feature | Description | Implementation |
|---------|-------------|----------------|
| **In-App Chat** | Real-time messaging for confirmed booking/match partners | `chat_messages` + Supabase Realtime |
| **No-Show Penalty** | Strike system for users who book "Pay on Arrival" and don't show | `profiles.strikes` |
| **2-Way Reviews** | Athlete ↔ Venue and Athlete ↔ Partner rating system | `reviews`, `partner_ratings` |
| **Verified Badges** | Visual trust indicators for skill and reliability | `profiles.is_skill_verified` |

### D. Admin Control

| Feature | Description | Implementation |
|---------|-------------|----------------|
| **Ad Engine** | Manage "Hero Banners" on Mobile Home Screen | `hero_ads` table |
| **Moderation** | Flag matches or "Shadow Ban" problematic users | `profiles.is_shadow_banned`, `matches.is_flagged` |
| **Push Center** | Broadcast notifications to specific cities or user types | Admin dashboard + push service |
| **Analytics Dashboard** | Platform-wide metrics and reporting | `/web-admin/app/dashboard/` |

---

## 🚀 Power Features

These are the **premium features** that differentiate Actra from basic booking apps:

### 1. Dynamic Pricing Engine

```
┌─────────────────────────────────────────────────────────────┐
│  DYNAMIC PRICING                                             │
├─────────────────────────────────────────────────────────────┤
│  Base Price: $20/hour                                        │
│                                                              │
│  Rules:                                                      │
│  ├── Weekdays 6:00-16:00  →  $15 (Off-peak)                │
│  ├── Weekdays 18:00-22:00 →  $30 (Prime Time)              │
│  ├── Weekends All Day     →  $25 (Weekend Rate)            │
│  └── Holidays             →  $35 (Holiday Rate)            │
└─────────────────────────────────────────────────────────────┘
```

### 2. QR Check-in System

```mermaid
sequenceDiagram
    participant A as Athlete
    participant S as System
    participant O as Owner

    A->>S: Creates Booking
    S->>A: Generates QR Code
    A->>O: Arrives at Venue, Shows QR
    O->>S: Scans QR Code
    S->>S: Validates Booking
    S->>O: Confirms Check-in ✓
    S->>A: Push Notification "Checked In"
```

### 3. No-Show Strike System

| Strikes | Consequence |
|:-------:|-------------|
| 0 | Normal user status |
| 1 | Warning notification sent |
| 2 | Cannot use "Pay on Arrival" for 7 days |
| 3 | Account temporarily restricted; manual review required |

### 4. Skill Verification System

| Criteria | Requirement |
|----------|-------------|
| **Verified Badge** | 5+ positive ratings from different partners |
| **Rating Threshold** | Average rating ≥ 4.0 stars |
| **Activity Threshold** | At least 3 completed matches |
| **Badge Display** | ✓ Verified badge shown on profile and in match listings |

### 5. Match Expiration Logic

```
Match Auto-Expiration Rules:
├── If current_players < max_players AND
├── Time until match < 2 hours
└── Status changed to 'expired'

Creator Notification:
"Your match could not be filled and has been cancelled."
```

### 6. Shadow Ban System

| Type | Visibility |
|------|------------|
| **Normal User** | All features accessible |
| **Shadow Banned** | User can see own content but invisible to others |

Shadow ban is applied by admins for:
- Repeated no-shows
- Inappropriate behavior reported by multiple users
- Spam or fake bookings

### 7. Equipment Rental Add-ons

| Equipment | Price | Sports |
|-----------|-------|--------|
| Racket | $3/hour | Tennis, Badminton, Table Tennis |
| Balls | $2/hour | Football, Basketball, Volleyball |
| Shoes | $5/hour | All indoor sports |
| Gloves | $2/hour | Gym |

---

## 🗄️ Database Schema

### Enum Types

| Enum | Values | Usage |
|------|--------|-------|
| `user_role` | `athlete`, `owner`, `admin` | Profile roles |
| `skill_level` | `beginner`, `intermediate`, `advanced`, `professional` | Player/match skill requirements |
| `sport_type` | `football`, `basketball`, `tennis`, `volleyball`, `badminton`, `table_tennis`, `swimming`, `gym`, `other` | Sport categorization |
| `booking_status` | `pending`, `confirmed`, `cancelled`, `completed`, `no_show` | Booking lifecycle |
| `match_status` | `open`, `full`, `cancelled`, `completed`, `expired` | Match lifecycle |
| `payment_status` | `pending`, `paid`, `refunded`, `pay_on_arrival` | Payment tracking |
| `venue_status` | `pending`, `approved`, `rejected`, `suspended` | Venue approval workflow |
| `participant_status` | `pending`, `confirmed`, `rejected` | Join request status |
| `day_of_week` | `monday` - `sunday` | Price rule scheduling |

### Core Tables Overview

| Table | Primary Key | Description | Key Relationships |
|-------|-------------|-------------|-------------------|
| `profiles` | `id` (UUID) | User profiles linked to auth.users | References `auth.users(id)` |
| `venues` | `id` (UUID) | Sports venues with location data | `owner_id` → `profiles(id)` |
| `courts` | `id` (UUID) | Individual courts within venues | `venue_id` → `venues(id)` |
| `price_rules` | `id` (UUID) | Dynamic pricing per court/time | `court_id` → `courts(id)` |
| `bookings` | `id` (UUID) | Court reservations | `court_id`, `user_id` |
| `equipment_rentals` | `id` (UUID) | Add-on equipment for bookings | `booking_id`, `equipment_id` |
| `matches` | `id` (UUID) | Matchmaking games | `creator_id`, `venue_id` |
| `match_participants` | `id` (UUID) | Players joined to matches | `match_id`, `user_id` |
| `events` | `id` (UUID) | Organized sports events | `organizer_id`, `venue_id` |
| `event_registrations` | `id` (UUID) | Event signups | `event_id`, `user_id` |
| `notifications` | `id` (UUID) | Push notification records | `user_id` |
| `hero_ads` (banners) | `id` (UUID) | Admin-managed promotional banners | `created_by` |
| `chat_messages` | `id` (UUID) | Match chat messages | `match_id`, `sender_id` |
| `favorites` | `id` (UUID) | User's favorite venues | `user_id`, `venue_id` |
| `reviews` | `id` (UUID) | Venue reviews (1-5 stars) | `user_id`, `venue_id` |
| `partner_ratings` | `id` (UUID) | Partner-to-partner ratings | `rater_id`, `rated_id`, `match_id` |

### Key Table Schemas

#### `profiles`
```sql
id UUID PRIMARY KEY              -- References auth.users(id)
full_name TEXT NOT NULL
avatar_url TEXT
role user_role DEFAULT 'athlete'
favorite_sports sport_type[]
skill_level skill_level DEFAULT 'beginner'
city TEXT
phone TEXT
bio TEXT
strikes INTEGER DEFAULT 0        -- No-show penalty counter
is_banned BOOLEAN DEFAULT false  -- Hard ban
is_shadow_banned BOOLEAN DEFAULT false  -- Soft ban (invisible to others)
is_skill_verified BOOLEAN DEFAULT false  -- Verified badge
rating_count INTEGER DEFAULT 0   -- Total ratings received
rating_avg DECIMAL(2,1) DEFAULT 0  -- Average rating
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

#### `venues`
```sql
id UUID PRIMARY KEY
name TEXT NOT NULL
description TEXT
address TEXT NOT NULL
location GEOGRAPHY(POINT, 4326)  -- PostGIS geospatial
images TEXT[]
owner_id UUID                    -- FK to profiles
status venue_status DEFAULT 'pending'
amenities TEXT[]
opening_time TIME DEFAULT '06:00'
closing_time TIME DEFAULT '23:00'
contact_phone TEXT
contact_email TEXT
working_hours JSONB              -- Detailed schedule per day
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

#### `courts`
```sql
id UUID PRIMARY KEY
venue_id UUID NOT NULL           -- FK to venues
name TEXT NOT NULL
sport_type sport_type NOT NULL
base_price DECIMAL(10, 2) NOT NULL
description TEXT
capacity INTEGER DEFAULT 1
is_indoor BOOLEAN DEFAULT false
is_active BOOLEAN DEFAULT true
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

#### `bookings`
```sql
id UUID PRIMARY KEY
court_id UUID NOT NULL           -- FK to courts
user_id UUID NOT NULL            -- FK to profiles
start_time TIMESTAMPTZ NOT NULL
end_time TIMESTAMPTZ NOT NULL
total_price DECIMAL(10, 2) NOT NULL
status booking_status DEFAULT 'pending'
payment_status payment_status DEFAULT 'pending'
payment_type TEXT                -- 'online', 'pay_on_arrival'
stripe_payment_id TEXT
is_walk_in BOOLEAN DEFAULT false
qr_code TEXT                     -- Unique QR code for check-in
checked_in_at TIMESTAMPTZ        -- When athlete checked in
notes TEXT
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

#### `matches`
```sql
id UUID PRIMARY KEY
creator_id UUID NOT NULL         -- FK to profiles
venue_id UUID                    -- FK to venues (optional)
sport sport_type NOT NULL
skill_required skill_level DEFAULT 'beginner'
max_players INTEGER NOT NULL DEFAULT 2
current_players INTEGER NOT NULL DEFAULT 1
date_time TIMESTAMPTZ NOT NULL
duration_minutes INTEGER NOT NULL DEFAULT 60
status match_status NOT NULL DEFAULT 'open'
description TEXT
is_private BOOLEAN DEFAULT false
is_flagged BOOLEAN DEFAULT false  -- Flagged by admin
fee_per_player DECIMAL(10, 2) DEFAULT 0
location_text TEXT
expires_at TIMESTAMPTZ           -- Auto-calculated: date_time - 2 hours
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

#### `match_participants`
```sql
id UUID PRIMARY KEY
match_id UUID NOT NULL           -- FK to matches
user_id UUID NOT NULL            -- FK to profiles
status participant_status DEFAULT 'pending'  -- pending, confirmed, rejected
joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
UNIQUE(match_id, user_id)
```

#### `hero_ads` (banners)
```sql
id UUID PRIMARY KEY
title TEXT NOT NULL
image_url TEXT NOT NULL
link_url TEXT
link_type TEXT DEFAULT 'external'  -- 'external', 'venue', 'event', 'match'
link_id UUID
status TEXT DEFAULT 'active'       -- 'active', 'inactive'
is_active BOOLEAN DEFAULT true
display_order INTEGER DEFAULT 0
start_date TIMESTAMPTZ
end_date TIMESTAMPTZ
target_cities TEXT[]               -- Cities to show ad in
created_by UUID                    -- FK to profiles
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

#### `partner_ratings`
```sql
id UUID PRIMARY KEY
match_id UUID NOT NULL           -- FK to matches
rater_id UUID NOT NULL           -- FK to profiles (who is rating)
rated_id UUID NOT NULL           -- FK to profiles (who is being rated)
rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5)
comment TEXT
created_at TIMESTAMPTZ
UNIQUE(match_id, rater_id, rated_id)
```

### Realtime Subscriptions

Enabled on these tables:
- `notifications` — Live notification delivery
- `chat_messages` — Real-time match chat
- `match_participants` — Live player count updates
- `bookings` — Booking status changes

---

## 🔧 API Functions

### RPC Functions (Supabase)

| Function | Parameters | Returns | Purpose |
|----------|------------|---------|---------|
| `check_booking_conflict` | `court_id`, `start_time`, `end_time`, `exclude_booking_id` | `BOOLEAN` | Prevents double-booking |
| `get_slot_price` | `court_id`, `datetime` | `DECIMAL` | Gets price for specific time slot |
| `calculate_booking_price` | `court_id`, `start_time`, `end_time` | `DECIMAL` | Calculates total booking cost |
| `increment_strike` | `user_id` | `INTEGER` | Adds no-show strike to user |
| `check_skill_verification` | `user_id` | `BOOLEAN` | Checks if user qualifies for verified badge |
| `expire_unfilled_matches` | — | `INTEGER` | Expires matches 2 hours before start |

### Database Triggers

| Trigger | Table | Event | Action |
|---------|-------|-------|--------|
| `trigger_match_player_count` | `match_participants` | INSERT/DELETE | Updates `matches.current_players` and status |
| `on_auth_user_created` | `auth.users` | INSERT | Creates profile automatically |
| `update_*_updated_at` | All major tables | UPDATE | Sets `updated_at = NOW()` |
| `trigger_check_skill_verification` | `partner_ratings` | INSERT | Checks and updates `is_skill_verified` |
| `trigger_no_show_strike` | `bookings` | UPDATE | Increments strikes when status = 'no_show' |

---

## 🔐 Security & Authentication

### Authentication Methods

| Method | Provider | Configuration |
|--------|----------|---------------|
| Email/Password | Supabase Auth | Native |
| Google OAuth | Supabase Auth | Requires Google Cloud Console setup |

### Row Level Security (RLS)

> [!CAUTION]
> **RLS is non-negotiable.** Ensure `user_id` is validated against `auth.uid()` in every write operation.

All tables have RLS enabled. Key policies:

| Table | Policy | Rule |
|-------|--------|------|
| `profiles` | View | Public (all can view, except shadow banned hidden) |
| `profiles` | Update | Only own profile |
| `venues` | View | Approved venues OR owner's own OR admin |
| `venues` | Create | Only owners/admins |
| `bookings` | View | Own bookings OR venue owner's bookings OR admin |
| `bookings` | Create | Own booking OR walk-in by venue owner |
| `matches` | View | Public non-flagged matches OR participant OR creator |
| `match_participants` | Insert | Only self with pending status |
| `match_participants` | Update | Only match creator (accept/reject) |
| `chat_messages` | View/Insert | Only match participants |
| `hero_ads` | Manage | Admin only |
| `partner_ratings` | Create | Only after completed match as participant |

### Storage Buckets

| Bucket | Public | Access Rule |
|--------|:------:|-------------|
| `avatars` | ✅ | Users manage own folder |
| `venues` | ✅ | Owners/admins can upload |
| `events` | ✅ | Owners/admins can upload |
| `hero-ads` | ✅ | Admin only |

---

## 📂 File Structure

### Mobile App (`/mobile`)

```
mobile/
├── app/                          # Expo Router pages
│   ├── _layout.tsx               # Root layout with auth guard
│   ├── index.tsx                 # Entry redirect
│   ├── (auth)/                   # Authentication screens
│   │   ├── _layout.tsx
│   │   ├── welcome.tsx           # Welcome/onboarding
│   │   ├── sign-in.tsx           # Login screen
│   │   ├── sign-up.tsx           # Registration screen
│   │   ├── forgot-password.tsx   # Password reset
│   │   └── admin-notice.tsx      # Admin-only message
│   ├── (athlete)/                # Athlete tab screens
│   │   ├── _layout.tsx           # Tab navigation
│   │   ├── index.tsx             # Home/discover with Hero Banners
│   │   ├── venues.tsx            # Venue listing
│   │   ├── matches.tsx           # Match listing + Find Partner
│   │   ├── bookings.tsx          # My bookings with QR codes
│   │   └── profile.tsx           # Profile settings
│   ├── (owner)/                  # Owner tab screens
│   │   ├── _layout.tsx           # Tab navigation
│   │   ├── index.tsx             # Owner dashboard
│   │   ├── bookings.tsx          # Venue bookings + QR Scanner
│   │   ├── pricing.tsx           # Dynamic pricing rules
│   │   ├── analytics.tsx         # Revenue analytics
│   │   └── profile.tsx           # Profile settings
│   ├── booking/                  # Booking flow
│   │   └── [courtId].tsx         # Court booking + equipment rental
│   ├── venue/                    # Venue details
│   │   └── [id].tsx              # Venue detail screen
│   └── match/                    # Match details
│       └── [id].tsx              # Match detail + chat + ratings
├── lib/                          # Business logic & utilities
│   ├── supabase.ts               # Supabase client initialization
│   ├── query.ts                  # TanStack Query client
│   ├── stores/                   # Zustand state stores
│   │   ├── auth.ts               # Authentication state
│   │   ├── bookings.ts           # Booking state
│   │   ├── matches.ts            # Match state
│   │   └── notifications.ts      # Notification state
│   ├── hooks/                    # Custom React hooks
│   │   ├── useBookings.ts        # Booking operations
│   │   ├── useMatches.ts         # Match operations
│   │   ├── useVenues.ts          # Venue queries
│   │   ├── useAnalytics.ts       # Analytics data
│   │   └── useHeroAds.ts         # Hero ad queries
│   └── i18n/                     # Internationalization
│       ├── index.ts              # i18next configuration
│       └── locales/              # Translation files
│           ├── en.json
│           ├── ru.json
│           └── uz.json
├── assets/                       # Images, fonts, static files
├── app.json                      # Expo configuration
├── tailwind.config.js            # NativeWind config
└── package.json
```

### Web Admin (`/web-admin`)

```
web-admin/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout
│   ├── globals.css               # Global styles
│   ├── login/                    # Admin login
│   │   └── page.tsx
│   └── dashboard/                # Protected admin dashboard
│       ├── layout.tsx            # Dashboard layout with sidebar
│       ├── page.tsx              # Dashboard home + analytics
│       ├── users/                # User management + moderation
│       │   └── page.tsx
│       ├── venues/               # Venue approval + management
│       │   └── page.tsx
│       ├── ads/                  # Hero banner management
│       │   └── page.tsx
│       └── notifications/        # Push notification center
│           └── page.tsx
├── components/                   # React components
│   ├── sidebar.tsx               # Navigation sidebar
│   ├── theme-provider.tsx        # Dark/light mode
│   └── ui/                       # Shadcn UI components
├── lib/                          # Utilities
│   ├── supabase/                 # Supabase clients
│   │   ├── client.ts             # Browser client
│   │   ├── server.ts             # Server client
│   │   └── middleware.ts         # Auth middleware
│   └── utils.ts                  # Helper functions
├── middleware.ts                 # Route protection
└── package.json
```

### Supabase (`/supabase`)

```
supabase/
├── config.toml                   # Local Supabase configuration
└── migrations/
    └── 20240101000000_initial_schema.sql  # Complete database schema
```

### Shared Package (`/packages/shared`)

```
packages/shared/
├── src/
│   ├── index.ts                  # Main exports
│   ├── constants.ts              # App constants & configurations
│   ├── utils.ts                  # Utility functions
│   └── types/
│       └── database.ts           # Auto-generated Supabase types
├── package.json
└── tsconfig.json
```

---

## 🔄 State Management

### Mobile App State Architecture

```mermaid
graph LR
    subgraph "Server State (TanStack Query)"
        Venues
        Bookings
        Matches
        HeroAds
    end
    
    subgraph "Client State (Zustand)"
        AuthStore["Auth Store"]
        UIStore["UI Store"]
    end
    
    API[Supabase API] --> Venues
    API --> Bookings
    API --> Matches
    API --> HeroAds
    
    AuthStore --> SupabaseAuth[Supabase Auth]
```

### Zustand Stores

| Store | Location | State |
|-------|----------|-------|
| `authStore` | `/mobile/lib/stores/auth.ts` | User session, profile, loading states |
| `bookingsStore` | `/mobile/lib/stores/bookings.ts` | Active booking creation state |
| `matchesStore` | `/mobile/lib/stores/matches.ts` | Match creation/filtering state |
| `notificationsStore` | `/mobile/lib/stores/notifications.ts` | Unread count, notification list |

### TanStack Query Hooks

| Hook | Location | Data |
|------|----------|------|
| `useVenues` | `/mobile/lib/hooks/useVenues.ts` | Venue listing with filters |
| `useBookings` | `/mobile/lib/hooks/useBookings.ts` | User's bookings |
| `useMatches` | `/mobile/lib/hooks/useMatches.ts` | Match listing and operations |
| `useAnalytics` | `/mobile/lib/hooks/useAnalytics.ts` | Owner analytics data |
| `useHeroAds` | `/mobile/lib/hooks/useHeroAds.ts` | Promotional banners |

---

## 🌐 Internationalization

### Supported Languages

| Code | Language | Native Name | File |
|------|----------|-------------|------|
| `en` | English | English | `/mobile/lib/i18n/locales/en.json` |
| `ru` | Russian | Русский | `/mobile/lib/i18n/locales/ru.json` |
| `uz` | Uzbek | O'zbekcha | `/mobile/lib/i18n/locales/uz.json` |

### Translation Structure

```json
{
  "common": {
    "loading": "Loading...",
    "error": "Something went wrong",
    "save": "Save",
    "cancel": "Cancel"
  },
  "auth": {
    "signIn": "Sign In",
    "signUp": "Sign Up",
    "email": "Email",
    "password": "Password"
  },
  "venues": {
    "title": "Venues",
    "book": "Book Now"
  },
  "matches": {
    "title": "Matches",
    "join": "Join Match",
    "pendingApproval": "Waiting for approval"
  },
  "booking": {
    "qrCode": "Show this QR to check in",
    "checkedIn": "You're checked in!"
  }
}
```

### Usage in Components

> [!IMPORTANT]
> **Never use hardcoded strings.** Always wrap text in `t('key')`.

```typescript
import { useTranslation } from 'react-i18next';

function Component() {
  const { t } = useTranslation();
  return <Text>{t('common.loading')}</Text>;
}
```

---

## 🎨 Design System

### Color Palette

| Name | Light Mode | Dark Mode | Usage |
|------|------------|-----------|-------|
| **Primary** | `#007AFF` | `#007AFF` | Buttons, links, active states |
| **Primary Dark** | `#0056B3` | `#0056B3` | Pressed states |
| **Secondary** | `#34C759` | `#34C759` | Success, grass/sports theme |
| **Background** | `#F5F5F7` | `#000000` | Page backgrounds |
| **Surface** | `#FFFFFF` | `#1C1C1E` | Cards, modals |
| **Text** | `#000000` | `#FFFFFF` | Primary text |
| **Text Secondary** | `#6B7280` | `#9CA3AF` | Muted text |
| **Border** | `#E5E7EB` | `#374151` | Dividers, outlines |
| **Error** | `#EF4444` | — | Error states |
| **Warning** | `#F59E0B` | — | Warning states |
| **Success** | `#10B981` | — | Success states |

### Sport Colors

| Sport | Color | Icon |
|-------|-------|------|
| Football | `#22C55E` | ⚽ |
| Basketball | `#F97316` | 🏀 |
| Tennis | `#84CC16` | 🎾 |
| Volleyball | `#FBBF24` | 🏐 |
| Badminton | `#06B6D4` | 🏸 |
| Table Tennis | `#EF4444` | 🏓 |
| Swimming | `#3B82F6` | 🏊 |
| Gym | `#8B5CF6` | 💪 |

### UI/UX Patterns

| Pattern | Implementation |
|---------|----------------|
| **Loading States** | Shimmer Skeletons (never blank screens) |
| **Button Feedback** | Haptic feedback on all mobile buttons |
| **Toasts** | Sonner (web), native toasts (mobile) |
| **Theme** | Dark/Light mode support via system preference |

---

## ⚙️ Environment Configuration

### Mobile App (`/mobile/.env`)

```bash
EXPO_PUBLIC_SUPABASE_URL=<your-supabase-url>
EXPO_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

### Web Admin (`/web-admin/.env.local`)

```bash
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
```

---

## 🚀 Development Commands

### Root Commands

```bash
# Install all dependencies
yarn install

# Start mobile app
yarn mobile:start

# Run mobile on iOS
yarn mobile:ios

# Run mobile on Android
yarn mobile:android

# Start web admin dev server
yarn web:dev

# Build web admin
yarn web:build

# Supabase commands
yarn supabase:start      # Start local Supabase
yarn supabase:stop       # Stop local Supabase
yarn supabase:migrate    # Push migrations
yarn supabase:gen-types  # Regenerate TypeScript types
```

### Direct Commands

```bash
# Mobile
cd mobile && npx expo start

# Web Admin
cd web-admin && npm run dev

# Supabase
supabase start
supabase db push
supabase gen types typescript --local > packages/shared/src/types/database.ts
```

---

## 📦 Deployment

### Mobile App (EAS Build)

```bash
# iOS build
eas build --platform ios

# Android build
eas build --platform android

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

### Web Admin (Vercel)

```bash
cd web-admin
npm run build
vercel deploy
```

### Supabase (Production)

```bash
# Link to production
supabase link --project-ref <project-id>

# Push to production
supabase db push --linked
```

---

## 📋 Business Logic Rules

### Booking Rules

| Rule | Implementation |
|------|----------------|
| **No double bookings** | `check_booking_conflict()` RPC function |
| **Slot duration** | 60 minutes (1-hour grid) |
| **Advance booking** | Min 1 hour, Max 14 days |
| **Walk-in bookings** | Only venue owners can create |
| **Cancellation** | Users can cancel own bookings; owners can cancel venue bookings |
| **QR Check-in** | Required for "Pay on Arrival" bookings |
| **No-show penalty** | Strike added if no check-in within 30 minutes of start time |

### Match Rules

| Rule | Implementation |
|------|----------------|
| **Player count** | Auto-updates via `trigger_match_player_count` |
| **Status change** | `open` → `full` when `current_players >= max_players` |
| **Join requests** | Creator must accept/reject; `participant_status = pending/confirmed/rejected` |
| **Match expiration** | Auto-expire 2 hours before start if not full |
| **Private matches** | Only visible to creator and confirmed participants |
| **Chat access** | Only confirmed participants can read/write messages |

### Pricing Rules

| Rule | Implementation |
|------|----------------|
| **Dynamic pricing** | `price_rules` table per court/day/time |
| **Fallback price** | `courts.base_price` when no rule matches |
| **Calculation** | `calculate_booking_price()` sums hourly prices |
| **Equipment rental** | Added to total at booking time |

### Trust & Moderation Rules

| Rule | Implementation |
|------|----------------|
| **Skill verification** | 5+ positive ratings from different partners |
| **Strike system** | 3 strikes = account restriction |
| **Shadow ban** | User invisible to others but can use app |
| **Hard ban** | Complete account lockout |

### Venue Approval

| Status | Visibility |
|--------|------------|
| `pending` | Owner only |
| `approved` | Public |
| `rejected` | Owner only + admin |
| `suspended` | Admin only |

---

## 🤖 Developer Guidelines (AI Instructions)

> [!CAUTION]
> These guidelines are **mandatory** for all development work on this project.

### 1. Strict Typing

```typescript
// ✅ CORRECT: Use generated types from Supabase
import { Database } from '@actra/shared/types/database';
type Profile = Database['public']['Tables']['profiles']['Row'];

// ❌ WRONG: Never use 'any' or inline types for database objects
const user: any = await supabase.from('profiles').select('*');
```

### 2. Internationalization (i18n)

```typescript
// ✅ CORRECT: All UI text wrapped in t()
<Text>{t('common.loading')}</Text>
<Button title={t('booking.confirm')} />

// ❌ WRONG: Hardcoded strings
<Text>Loading...</Text>
<Button title="Confirm Booking" />
```

### 3. UI/UX Standards

```typescript
// ✅ CORRECT: Shimmer skeleton for loading
if (isLoading) return <SkeletonLoader />;

// ✅ CORRECT: Haptic feedback on mobile buttons
import * as Haptics from 'expo-haptics';
onPress={() => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  handleAction();
}}

// ❌ WRONG: Blank screen or spinner only
if (isLoading) return null;
```

### 4. Security (RLS)

```typescript
// ✅ CORRECT: RLS handles auth, but always validate writes
const { data, error } = await supabase
  .from('bookings')
  .insert({ 
    user_id: session.user.id,  // Always use authenticated user ID
    court_id,
    start_time,
    end_time 
  });

// ❌ WRONG: Never trust client-provided user_id
const { data } = await supabase
  .from('bookings')
  .insert({ user_id: requestBody.userId }); // SECURITY RISK!
```

### 5. Offline Support

```typescript
// ✅ CORRECT: Show cached data when offline
const { data, isLoading, error } = useQuery({
  queryKey: ['venues'],
  queryFn: fetchVenues,
  staleTime: 1000 * 60 * 5, // 5 minutes
  gcTime: 1000 * 60 * 60, // 1 hour cache
});

if (error && !data) {
  return <OfflineMessage />;
}
```

### 6. Error Handling

```typescript
// ✅ CORRECT: User-friendly error messages
try {
  await createBooking(data);
} catch (error) {
  toast.error(t('errors.bookingFailed'));
  console.error('Booking error:', error);
}

// ❌ WRONG: Exposing technical errors to users
catch (error) {
  alert(error.message); // Never show raw error messages
}
```

### 7. Component Structure

```typescript
// ✅ CORRECT: Consistent component structure
export function VenueCard({ venue }: { venue: Venue }) {
  const { t } = useTranslation();
  
  // Hooks first
  const { mutate: toggleFavorite } = useFavorite();
  
  // Event handlers
  const handleFavorite = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(venue.id);
  };
  
  // Render
  return (
    <Card>
      <Text>{venue.name}</Text>
      <Button onPress={handleFavorite} title={t('venue.favorite')} />
    </Card>
  );
}
```

---

## 📐 Conventions & Standards

### Code Conventions

| Area | Convention |
|------|------------|
| **Language** | TypeScript (strict mode) |
| **Formatting** | Prettier (default config) |
| **Linting** | ESLint |
| **Naming** | camelCase (variables), PascalCase (components), snake_case (database) |
| **Import order** | React → External → Internal → Types |

### File Naming

| Type | Convention | Example |
|------|------------|---------|
| Component | PascalCase | `VenueCard.tsx` |
| Hook | camelCase with `use` prefix | `useVenues.ts` |
| Store | camelCase | `auth.ts` |
| Utility | camelCase | `utils.ts` |
| Route | lowercase with brackets for params | `[id].tsx` |

### Database Conventions

| Convention | Example |
|------------|---------|
| Table names | Plural, snake_case | `match_participants` |
| Column names | snake_case | `created_at` |
| Primary keys | UUID named `id` | `id UUID PRIMARY KEY` |
| Foreign keys | `<table>_id` | `venue_id`, `user_id` |
| Timestamps | `created_at`, `updated_at` | TIMESTAMPTZ |
| Soft delete | Not used (CASCADE) | — |

### Git Workflow

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready code |
| `develop` | Integration branch |
| `feature/*` | New features |
| `fix/*` | Bug fixes |

---

## 🔗 External Resources

| Resource | URL |
|----------|-----|
| Admin Panel | https://admin.actra.app |
| Terms of Service | https://actra.app/terms |
| Privacy Policy | https://actra.app/privacy |
| Support Email | support@actra.app |

---

## 📝 Quick Reference

### Adding a New Feature Checklist

1. [ ] Add database tables/columns in new migration
2. [ ] Regenerate types: `yarn supabase:gen-types`
3. [ ] Create/update RLS policies
4. [ ] Add Zustand store if needed
5. [ ] Create TanStack Query hook
6. [ ] Add translations to all locale files (en, ru, uz)
7. [ ] Create UI components with loading skeletons
8. [ ] Add haptic feedback to buttons
9. [ ] Add routes/screens
10. [ ] Test on all platforms

### Common Queries

```typescript
// Get user profile
const { data } = await supabase
  .from('profiles')
  .select('*')
  .eq('id', userId)
  .single();

// Get approved venues with courts
const { data } = await supabase
  .from('venues')
  .select('*, courts(*)')
  .eq('status', 'approved');

// Create booking with equipment
const { data, error } = await supabase
  .from('bookings')
  .insert({
    court_id: courtId,
    user_id: userId,
    start_time: startTime,
    end_time: endTime,
    total_price: price,
    qr_code: generateQRCode(),
  });

// Request to join match
const { data, error } = await supabase
  .from('match_participants')
  .insert({
    match_id: matchId,
    user_id: userId,
    status: 'pending',
  });

// Accept join request (as match creator)
const { data, error } = await supabase
  .from('match_participants')
  .update({ status: 'confirmed' })
  .eq('id', participantId);

// Subscribe to notifications
const channel = supabase
  .channel('notifications')
  .on('postgres_changes', 
    { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
    (payload) => handleNotification(payload.new)
  )
  .subscribe();
```

---

> **Maintained by**: Actra Development Team  
> **Last Updated**: January 2026  
> **Contact**: support@actra.app
