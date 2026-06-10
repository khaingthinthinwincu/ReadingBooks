import { createClient } from '@supabase/supabase-js';

// Retrieve direct configuration or fallback safely
const metaEnv = (import.meta as any).env || {};
const supabaseUrl = metaEnv.VITE_SUPABASE_URL || 'https://imjdtnehocuhdvddowpa.supabase.co';
const supabaseAnonKey = metaEnv.VITE_SUPABASE_ANON_KEY || 'sb_publishable_YTvhpcYWqxlAlxL-OsVk_w_MdJ89vCF';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const SUPABASE_SQL_SETUP = `-- Copy and paste the following SQL script in your Supabase SQL Editor:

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

-- Disable Row Level Security (RLS) for testing or wide-open access
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE reading_sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE session_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE comments DISABLE ROW LEVEL SECURITY;
ALTER TABLE comment_reactions DISABLE ROW LEVEL SECURITY;`;
