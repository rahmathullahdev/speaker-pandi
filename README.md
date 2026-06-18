# Central Music Broadcast System

A production-ready web application for controlling music playback across multiple retail shops from a single admin dashboard, powered by **Next.js 15**, **Supabase Realtime**, and **TypeScript**.

---

## Features

- **Admin Dashboard** — Upload songs, control playback globally, monitor shop status
- **Shop Player** — Fullscreen player that receives instant realtime commands
- **Supabase Realtime** — No page refresh needed; all shops respond instantly
- **Role-based Auth** — Admin vs Shop users with protected routes
- **Dark / Light Mode** — Toggle from the sidebar
- **Responsive** — Works on any screen size

---

## Setup Instructions

### 1. Environment Variables

Your `.env.local` is already configured. If you need to re-create it:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

> ⚠️ Never commit `.env.local` to version control.

---

### 2. Supabase Database Setup

Run the following SQL in your **Supabase SQL Editor** (`Project → SQL Editor → New query`):

```sql
-- Shops table
CREATE TABLE IF NOT EXISTS shops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  location TEXT,
  status TEXT DEFAULT 'offline',
  last_seen TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Songs table
CREATE TABLE IF NOT EXISTS songs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  file_url TEXT NOT NULL,
  duration INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Playback state (single global row)
CREATE TABLE IF NOT EXISTS playback_state (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  current_song_id UUID REFERENCES songs(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'STOP',
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Insert the single global playback state row
INSERT INTO playback_state (status) VALUES ('STOP')
ON CONFLICT DO NOTHING;

-- Enable RLS
ALTER TABLE shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE playback_state ENABLE ROW LEVEL SECURITY;

-- RLS Policies - allow all authenticated users to read
CREATE POLICY "authenticated_read_shops" ON shops FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read_songs" ON songs FOR SELECT TO authenticated USING (true);
CREATE POLICY "authenticated_read_playback" ON playback_state FOR SELECT TO authenticated USING (true);

-- Allow all authenticated users to write (admin controls enforced at app level)
CREATE POLICY "authenticated_write_shops" ON shops FOR ALL TO authenticated USING (true);
CREATE POLICY "authenticated_write_songs" ON songs FOR ALL TO authenticated USING (true);
CREATE POLICY "authenticated_write_playback" ON playback_state FOR ALL TO authenticated USING (true);
```

---

### 3. Supabase Storage Setup

1. Go to **Supabase Dashboard → Storage**
2. Create a new bucket named `songs`
3. Set it to **Public**
4. Under **Policies**, add a policy to allow authenticated users to upload:
   - Operation: `INSERT`
   - Target: Authenticated users

---

### 4. Enable Supabase Realtime

1. Go to **Supabase Dashboard → Database → Replication**
2. Enable Realtime for the `playback_state` and `shops` tables

---

### 5. Create User Accounts

#### Admin User

In **Supabase Dashboard → Authentication → Users → Invite User**:
- Email: `admin@yourstore.com`
- After creation, go to the user → Edit → User Metadata:
```json
{ "role": "admin" }
```

#### Shop Users

For each shop (e.g., Shop 1 and Shop 2):
- Create user: `shop1@yourstore.com`
- User Metadata:
```json
{ "role": "shop", "shop_id": "<shop-uuid-from-shops-table>" }
```

---

### 6. Add Your Shops to the Database

Run in SQL Editor:
```sql
INSERT INTO shops (name, location) VALUES
  ('Shop 1', 'Main Street'),
  ('Shop 2', 'Mall Branch');
```

Copy the generated UUIDs and assign them to each shop user's metadata.

---

### 7. Run the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## User Flows

### Admin Flow
1. Go to `/login` → sign in with admin credentials
2. Redirected to `/admin` dashboard
3. Upload MP3 files via **Upload Song** button
4. Click **Play** on any song → all connected shops instantly play it
5. Use **Pause** / **Stop** to control playback globally
6. Monitor shop online/offline status in the right panel

### Shop Flow
1. Open browser on shop PC → go to `/login`
2. Sign in with shop credentials
3. Redirected to `/player/<shopId>`
4. Click **Enable Audio Playback**
5. Player is now connected — music plays automatically when admin broadcasts

---

## Project Structure

```
/app
  /admin          - Admin dashboard (protected)
  /player
    /[shopId]     - Shop player page
  /login          - Login page
  /unauthorized   - Access denied page
/components
  /admin          - Dashboard components
  /player         - Player components
/hooks            - Custom React hooks (usePlayback, useShops)
/lib
  /supabase       - Supabase clients (browser + server + middleware)
  utils.ts        - Helper functions
/types            - TypeScript interfaces
```

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Next.js | 15 | Framework (App Router) |
| TypeScript | 5 | Type safety |
| Tailwind CSS | 4 | Styling |
| Supabase | Latest | Auth, DB, Storage, Realtime |
| next-themes | Latest | Dark/Light mode |
| sonner | Latest | Toast notifications |
| lucide-react | Latest | Icons |
