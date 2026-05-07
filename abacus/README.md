# Actra — Sports Community Platform

A production-ready MVP for a multi-tenant sports booking and social platform.

## 🏗️ Architecture

This is a monorepo containing:

- **`/mobile`** - React Native + Expo mobile app (Athletes & Owners)
- **`/web-admin`** - Next.js 14 admin panel
- **`/supabase`** - Database schema and migrations
- **`/packages/shared`** - Shared TypeScript types and utilities

## 🛠️ Tech Stack

### Mobile (Athlete & Owner)
- React Native + Expo SDK 50+
- Expo Router (file-based routing)
- NativeWind (Tailwind for React Native)
- Zustand (client state)
- TanStack Query (server state)
- i18next (multilingual: EN, RU, UZ)

### Web Admin
- Next.js 14 (App Router)
- Tailwind CSS
- Shadcn/UI
- Lucide Icons
- Sonner (toasts)

### Backend
- Supabase (PostgreSQL)
- Row Level Security (RLS)
- Supabase Auth (Email & Google)
- Supabase Realtime
- Supabase Storage

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Yarn or npm
- Expo CLI
- Supabase CLI

### 1. Clone and Install

```bash
# Install dependencies
yarn install

# Or with npm
npm install
```

### 2. Set Up Supabase

```bash
# Start local Supabase
supabase start

# Apply migrations
supabase db push

# Generate types (optional)
yarn supabase:gen-types
```

### 3. Configure Environment Variables

Copy the example env files and fill in your values:

```bash
cp mobile/.env.example mobile/.env
cp web-admin/.env.example web-admin/.env.local
```

### 4. Run the Apps

#### Mobile App
```bash
yarn mobile:start
# Or
cd mobile && npx expo start
```

#### Web Admin
```bash
yarn web:dev
# Or
cd web-admin && npm run dev
```

## 📱 Mobile App Features

### Athlete Dashboard
- 🏟️ Browse and book venues
- 🤝 Find and join matches
- 📅 Manage bookings
- 💬 Real-time match chat
- 🔔 Push notifications
- 🌐 Multilingual (EN/RU/UZ)

### Owner Dashboard
- 📊 Analytics & revenue tracking
- 💰 Dynamic pricing rules
- 🚶 Walk-in booking management
- 📈 Occupancy tracking

## 🔐 Security

- Row Level Security (RLS) on all tables
- Role-based access control (athlete/owner/admin)
- Owners cannot see other owners' data
- Admin-only web panel access

## 🎨 Design System

- **Primary Color**: #007AFF (Sporty Blue)
- **Secondary Color**: #34C759 (Grass Green)
- **Theme**: Dark/Light mode support
- **Typography**: System fonts
- **Feedback**: Sonner (web), Haptics (mobile)

## 📂 Project Structure

```
actra/
├── mobile/                 # Expo React Native app
│   ├── app/               # Expo Router pages
│   │   ├── (auth)/       # Auth screens
│   │   ├── (athlete)/    # Athlete tab screens
│   │   └── (owner)/      # Owner tab screens
│   ├── components/        # Shared components
│   ├── lib/              # Utilities, hooks, stores
│   └── assets/           # Images, fonts
│
├── web-admin/             # Next.js admin panel
│   ├── app/              # App Router pages
│   │   ├── dashboard/    # Admin dashboard
│   │   └── login/        # Auth page
│   ├── components/       # UI components
│   └── lib/             # Utilities
│
├── supabase/              # Supabase configuration
│   ├── migrations/       # SQL migrations
│   └── config.toml       # Local config
│
└── packages/
    └── shared/           # Shared types & utils
```

## 🗄️ Database Schema

### Core Tables
- `profiles` - User profiles (athlete/owner/admin)
- `venues` - Sports venues
- `courts` - Individual courts within venues
- `price_rules` - Dynamic pricing rules
- `bookings` - Court bookings
- `matches` - Matchmaking games
- `match_participants` - Match player tracking
- `events` - Sports events
- `notifications` - Push notifications
- `hero_ads` - Home screen banners
- `chat_messages` - Match chat

## 🔗 API Functions

Supabase RPC functions:
- `check_booking_conflict` - Prevent double bookings
- `get_slot_price` - Get dynamic pricing
- `calculate_booking_price` - Calculate total booking cost

## 📦 Deployment

### Mobile
```bash
# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

### Web Admin
```bash
# Build
cd web-admin && npm run build

# Deploy to Vercel
vercel deploy
```

### Supabase
```bash
# Push to production
supabase db push --linked

# Or deploy via dashboard
```

## 📝 License

MIT License - See LICENSE file for details.

---

Built with ❤️ for sports enthusiasts everywhere.









# Actra


