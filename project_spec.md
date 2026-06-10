# Project Specification: Books & Friends

## 1. Project Overview
**Books & Friends** is a social reading application that brings friends together to coordinate, discuss, and track reading progress in real time. The app focuses on chapter-based milestone checklists, single-thread community discussions, and multiple emoji reactions to foster lighthearted, social study guilds.

---

## 2. Core Constraints & Simple Scope Limits (v1)
To ensure craft, simplicity, and focused scope during development, the following architectural guardrails are established:
*   **One Book Per Session**: Each reading session centers strictly around exactly *one* book.
*   **Flat Single-Thread Discussion**: Study guild channels utilize a simple, flat chronological thread for discussion to keep the layout cohesive and clear.
*   **Chapter-Based Progress Tracking**: Progress is quantified strictly through chapter completion checklists, not arbitrarily sized page counts. Progress is rendered with interactive linear progress bars.
*   **Flexible Multi-Emoji Reactions**: Members can express themselves by choosing and toggling *multiple different emojis* (e.g. 👍, ❤️, 🔥, etc.) on comments simultaneously.
*   **No Session Visibility Settings (v1)**: Every book circle is public to allow frictionless exploration; private session toggles are moved to next/future versions.
*   **No Notification Engine (v1)**: Notifications, live push triggers, or popup alerts are omitted in v1 for visual clarity and minimalist mechanics.
*   **No Search Engine (v1)**: Filtering by lists (All, Joined, Done) handles active browsing, preventing visual clutter from unrequested search structures.

---

## 3. Product Features & Flow

### User Onboarding & Registration
*   **Self-Registration Portal**: Anyone can register with a unique handle/username, pick an aesthetic avatar, write a customized mini-bio, and pick a custom avatar theme color.
*   **Simulated User Switcher**: Allows toggling simulated active characters to view different members' progress and test multi-user reactions elegantly.

### Reading Session Management
*   **Host Creation Wizard**: Hosts can instantiate a reading circle by supplying:
    *   Book Title
    *   Author
    *   Total Chapters (1 to 100)
    *   Custom Chapter Titles (Optional, fallback to preprocessed auto-labeled "Chapter X")
    *   Description & Milestone Goals
    *   Aesthetic Cover Theme Swatch
*   **Cooperative Progress Matrix**:
    *   Interactive chapter checkpoints allow quick-updating of a member's current chapter by clicking segments.
    *   Visual cooperative progress gauge shows a combined percentage completion rate across all joined circle participants.

---

## 4. Visual Themes & Aesthetic Pairings ("Vibrant Palette")
*   **Color Mood**: Warm off-whites, creamy parchment backgrounds, rich secondary text tones, crisp borders (`border-brand-border`), and vibrant primary accents (`bg-brand-primary` / `bg-brand-secondary`).
*   **Typography**: Clean high-contrast displays paired with high-legibility layout structures.
*   **Micro-Animations & Transitions**: Delicate fade-in, hover scaling feedback, and smooth progress tracking updates driven by custom layouts.

---

## 5. Technology & Offline Storage Engine
*   **Runtime Environment**: React (Vite) + Tailwind CSS + Lucide Icons + Motion Layout.
*   **State & Offline Persistence**: Complete robust state coordination synchronized automatically to `localStorage` key-value collections as a fallback cache, accompanied by direct real-time cloud data synchronization.

---

## 6. Supabase Cloud Integration & Live Sync

A robust real-time cloud database layer is integrated with **Supabase** acting as the central persistent store.

### Database Connection Configuration
*   **Supabase API URL**: `https://imjdtnehocuhdvddowpa.supabase.co`
*   **Environment Variables**: Defined in `.env.example` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
*   **Client Core**: Initialized securely in `/src/supabase.ts` with manual fallback declarations.

### Live Sync & Hybrid Storage Fallback Strategy
*   **Optimistic UI Updates**: Any user registrations, newly created reading circles, member join events, progress updates, or discussion comments perform immediate optimistic local updates.
*   **Supabase Real-Time Upserts**: Updates are immediately pushed up to the Supabase tables in the background.
*   **Graceful Offline Fallback**: If tables are missing or there is no network connection, the application continues to run in robust **Local Storage Fallback Mode** so users do not lose their draft data. Friendly status banners are presented indicating sync status:
    *   **Live Database Sync Active** (Green indicator): Completely connected and synced with Supabase.
    *   **Database Tables Missing on Supabase** (Yellow warning banner): Connection successful but tables do not exist yet. Shows a copyable setup SQL code drawer.
    *   **Offline Mode** (Red warning banner): Network or connection issues, utilizing localStorage mirroring.

### SQL Database Schema
The database tables are described in `/supabase_schema.sql` and the initialization file `/src/supabase.ts`.

```sql
-- Create Users table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  joined_date TEXT NOT NULL,
  color TEXT NOT NULL
);

-- Create Reading Sessions table
CREATE TABLE IF NOT EXISTS reading_sessions (
  id TEXT PRIMARY KEY,
  host_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  total_chapters INTEGER NOT NULL,
  chapter_titles JSONB,
  description TEXT,
  target_date TEXT,
  cover_color TEXT NOT NULL
);

-- Create Session Members table
CREATE TABLE IF NOT EXISTS session_members (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES reading_sessions(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  current_chapter INTEGER NOT NULL DEFAULT 0,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  joined_at TEXT NOT NULL,
  UNIQUE(session_id, user_id)
);

-- Create Comments table
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES reading_sessions(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Create Comment Reactions table
CREATE TABLE IF NOT EXISTS comment_reactions (
  id TEXT PRIMARY KEY,
  comment_id TEXT NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  emoji TEXT NOT NULL,
  UNIQUE(comment_id, user_id, emoji)
);

-- Row Level Security (RLS) is disabled for collaborative sandbox flow
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE reading_sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE session_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE comments DISABLE ROW LEVEL SECURITY;
ALTER TABLE comment_reactions DISABLE ROW LEVEL SECURITY;
```

### Preinstalled Custom Accounts Seed
The system includes built-in seed scripts to easily sync three custom user rows (`usera@gmail.com`, `userb@gmail.com`, `userc@gmail.com`) to the database, complete with their preloaded reading trackings, chapter counts, and comments, triggerable directly via the integrated **Run Seed Script** control banner.

