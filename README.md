# NOVA — Social Network MVP

A shared-backend starter for a responsive social web app and Expo mobile app.

## Stack
- Web: Next.js App Router, TypeScript, Tailwind CSS
- Mobile: Expo + React Native + TypeScript
- Backend: Supabase Auth, PostgreSQL, Realtime, Storage

## Quick start

### 1) Supabase
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Storage, create a public bucket named `post-media` (or adapt policies).
4. Copy the project URL and anon key.

### 2) Web
```bash
cd apps/web
cp .env.example .env.local
npm install
npm run dev
```

### 3) Mobile
```bash
cd apps/mobile
cp .env.example .env
npm install
npx expo start
```

Set the same `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in the mobile app.

## MVP scope
- Email/password sign-up and sign-in
- Public profile basics
- Create text posts
- Feed ordered newest-first
- Like/unlike posts
- Realtime feed refresh
- Responsive web shell and mobile starter screen
- Light/dark theme toggle on web

## Important production work still required
This is a runnable foundation, not a finished production social network. Before public launch, add email verification flows, abuse/report moderation, rate limits, pagination, media upload validation, privacy controls, account deletion/export, observability, backups, and security review. Do not put service-role keys in client apps.
