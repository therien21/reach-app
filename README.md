# REACH — Patient Wellness Platform

REACH is a chiropractic wellness platform consisting of:

- **Mobile app** (`/`) — Expo + React Native app for patients (iOS/Android)
- **Chiropractor dashboard** (`/dashboard`) — Vite + React web app for practitioners

The REACH framework tracks 5 pillars: **R**est, **E**xercise, **A**ttitude, **C**hiropractic, **D**iet.

---

## Prerequisites

- Node.js 18+
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (`npm install -g expo-cli`)
- [Supabase account](https://app.supabase.com) (free tier works)
- iOS Simulator / Android Emulator, or the [Expo Go](https://expo.dev/go) app on your phone

---

## Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd reach-app

# Install mobile app deps
npm install

# Install dashboard deps
cd dashboard && npm install && cd ..
```

### 2. Create your Supabase project

1. Go to [app.supabase.com](https://app.supabase.com) and create a new project.
2. In the Supabase dashboard → **SQL Editor**, paste and run the migration:

```bash
# From reach-app/
cat supabase/migrations/20240101000000_initial.sql
```

Copy the entire SQL and run it in the Supabase SQL Editor.

### 3. Configure environment variables

Copy the example env file:

```bash
cp .env.example .env
```

Edit `.env` and fill in your Supabase credentials (found in **Project Settings → API**):

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # for scripts/seed only
```

For the dashboard, create `dashboard/.env.local`:

```bash
cp dashboard/.env.example dashboard/.env.local
# then fill in the same VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY values
```

### 4. (Optional) Seed sample data

```bash
# If a seed script is present:
node scripts/seed.js
```

---

## Running the Mobile App

```bash
# From reach-app/
npx expo start
```

Then:
- Press `i` to open in iOS Simulator
- Press `a` to open in Android Emulator
- Scan the QR code with Expo Go on your phone

> HealthKit integration (sleep, activity, heart rate) is only available on real iOS devices. The simulator will show zero values.

---

## Running the Chiropractor Dashboard

```bash
cd dashboard
npm run dev
# Opens at http://localhost:3001
```

### Dashboard pages

| Route | Description |
|---|---|
| `/` | Overview — stat cards, engagement chart, health alerts |
| `/patients` | Patient table with click-through detail panel |
| `/intel` | Health Intel — sleep distribution, sleep vs. body feel correlation |
| `/messages` | Patient messaging with smart check-in suggestions |

---

## Environment Variables Reference

### Mobile app (root `.env`)

| Variable | Description |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (seed scripts only — never ship to client) |

### Dashboard (`dashboard/.env.local`)

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Same Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Same anon key |

---

## Project Structure

```
reach-app/
├── app/                    # Expo Router screens
│   ├── _layout.tsx         # Root layout + auth gate
│   ├── auth/index.tsx      # Login / signup
│   └── (tabs)/             # 4 main tabs
│       ├── index.tsx       # Today (home) screen
│       ├── reach.tsx       # REACH pillar tracking
│       ├── devices.tsx     # Device connections
│       └── profile.tsx     # User profile
├── components/             # Reusable UI cards
├── constants/reach.ts      # REACH colors, pillars, affirmations
├── hooks/useHealthKit.ts   # HealthKit data hook
├── lib/
│   ├── supabase.ts         # Supabase client + query helpers
│   └── healthkit.ts        # HealthKit read functions
├── types/index.ts          # Shared TypeScript types
├── dashboard/              # Chiropractor web dashboard
│   ├── src/
│   │   ├── App.tsx         # Router + layout
│   │   ├── components/
│   │   │   └── Sidebar.tsx
│   │   ├── pages/
│   │   │   ├── Overview.tsx
│   │   │   ├── Patients.tsx
│   │   │   ├── HealthIntel.tsx
│   │   │   └── Messages.tsx
│   │   └── lib/supabase.ts # Dashboard Supabase client
│   ├── vite.config.ts
│   └── package.json
└── supabase/
    └── migrations/
        └── 20240101000000_initial.sql  # Full schema + RLS
```

---

## REACH Color Reference

| Pillar | Color | Hex |
|---|---|---|
| Rest | Blue | `#5B82B0` |
| Exercise | Amber | `#D49A3E` |
| Attitude | Purple | `#B06BA8` |
| Chiropractic | Green | `#6A9E6E` |
| Diet | Terracotta | `#CD6B5B` |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile | Expo 51, React Native, Expo Router |
| Health data | expo-health (HealthKit on iOS) |
| Dashboard | Vite 5, React 18, React Router 6 |
| Charts | Recharts |
| Backend | Supabase (PostgreSQL + Auth + RLS) |
| Language | TypeScript throughout |

---

Built by Thiesing Labs.
