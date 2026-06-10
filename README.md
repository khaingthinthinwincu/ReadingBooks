# Books & Friends 📖👥

An elegant, real-time social reading platform designed to bring friends together to coordinate, discuss, and track book progress concurrently. Built on the **"Vibrant Palette"** user interface theme with rich off-whites, creamy parchment elements, and crisp contrast headers, **Books & Friends** optimizes joint study guilds with interactive progress grids, single-threaded chat rooms, multiple emoji reactions, and bilingual capabilities (English & Burmese).

---

## 🚀 Key Architectural Constraints (v1 Scope Limit)

To ensure simplicity, high-fidelity visual layout, and high craft, several functional constraints are established:
1. **One Book Per Session**: Every reading circle centers strictly on exactly *one* book.
2. **Flat, Single-Threaded Discussions**: Keeps community interactions straightforward and cohesive under a chronological stream.
3. **Chapter-Based Progress**: Metrics are structured purely around custom chapter checkboxes (1 to 100 chapters) rather than arbitrary, unaligned page counts.
4. **Flexible Multi-Emoji Reactions**: Users can easily express thoughts by choosing and toggling *multiple different emoji overlays* (👍, ❤️, 🔥, 💡, 👏, 😭) on any comment.
5. **No Notification Noise**: Live push triggers, alerts, and badge clutter are omitted in v1 for a focused, peaceful screen experience.
6. **No Cluttered Filters**: Simple state filters (**All**, **Joined**, **Done**) guide browsing without needing complex search bars.

---

## ✨ Features & User Flows

### 🧑‍💻 Simulated Multi-User Testbed & Onboarding
* **Self-Registration**: Set up clean identities with customized handles, pick an aesthetic preset avatar or upload your own, write a biography, and choose your personal avatar signature color.
* **Instant Character Switcher**: Test multi-player cooperative behaviors by switching active simulated session personas immediately right from the sidebar.
* **Built-in Seeding Setup**: One-click action banner to popuate the workspace with preset simulated profiles: `alice_reads`, `bob_chapters`, and `charlie_pages`, together with their existing progress logs and comments.

### 📚 Reading Session Lifecycle
* **Circle Creation Wizard**: Start a reading circle with your custom book title, author, total chapters, optional distinct chapter-by-chapter titles, target timeline milestone goal, and cover swatch.
* **Interactive Chapter Checkpoints**: Log current reading thresholds. Simply check off individual chapters inside the checklist matrix or click progress segments to quick-jump directly.
* **Cooperative Completion Metric**: Watch a calculated combined progress rate across all joined circle participants update under a visual progress matrix in real-time.

### 🌎 Language Customizer
* Fully localized in **English (EN)** and **Burmese (မြန်မာဘာသာ - MY)** with a global state context. Switch layouts, buttons, errors, helper alerts, and text labels instantly without reloading.

---

## 🛠️ Technology & Persistence Architecture

### Tech Stack
* **UI Foundation**: React 18 (Vite SPA) & TypeScript 
* **Styling**: Tailwind CSS utility design configuration
* **Icons & Motion**: Lucide-React coupled with Tailwind micro-transition layouts
* **Data Integration**: **Supabase PostgreSQL** real-time client SDK with safe, robust state coordination

### Hybrid Synchronized Cache Strategy
If there's an unstable internet connection or the Supabase schema isn't fully provisioned, the application switches instantly into a fallback mode using custom `localStorage` syncing, complete with dynamic status bars detailing execution limits:
* 🟢 **Live Database Sync Active** *(Synced with Supabase engine)*
* 🟡 **Database Tables Missing on Supabase** *(Prompts setup guidance + ready-to-run copyable SQL query schema)*
* 🔴 **Offline Local-first Mode Active** *(Utilizes the local storage fallback to save all state entries safely)*

---

## 🗄️ Database Schemas (Supabase PostgreSQL)

```sql
-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  joined_date TEXT NOT NULL,
  color TEXT NOT NULL
);

-- 2. Reading Sessions Table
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

-- 3. Session Members Table
CREATE TABLE IF NOT EXISTS session_members (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES reading_sessions(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  current_chapter INTEGER NOT NULL DEFAULT 0,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  joined_at TEXT NOT NULL,
  UNIQUE(session_id, user_id)
);

-- 4. Discussion Comments Table
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES reading_sessions(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- 5. Comment Reactions Table
CREATE TABLE IF NOT EXISTS comment_reactions (
  id TEXT PRIMARY KEY,
  comment_id TEXT NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  emoji TEXT NOT NULL,
  UNIQUE(comment_id, user_id, emoji)
);
```

---

## 📂 Source Code Walkthrough

```bash
/src
├── App.tsx                    # Primary state coordinator, layout wrapper, UI router, page headers
├── supabase.ts                # Supabase initialization client & prebuilt-SQL configurations
├── types.ts                   # Core Type definitions & models (User, Session, Comment, etc.)
├── mockData.ts                # Structured mock registers & preloaded session fallbacks
├── index.css                  # Tailwinds directives and custom fonts/themes definitions
├── /components                # Modular, self-contained interactive UI view sheets:
│   ├── CreateSessionModal.tsx # Form creation controls (total chapters, descriptions, swatch colors)
│   ├── EditProfileModal.tsx   # Direct profile details customized panel with local image uploads support
│   ├── RegisterModal.tsx      # Sign-up sheet with avatar preset indicators & drag-and-drop file inputs
│   └── SessionDiscussion.tsx  # Flat chat timeline with multiple groupable reactions triggers
└── /locales                   # Localized string dictionary layers:
    ├── LanguageContext.tsx    # State context hook selector
    ├── en.ts                  # English definitions dictionary
    └── my.ts                  # Burmese definitions dictionary
```

---

## ⚙️ Getting Started

### Local Setup Instructions

1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Environment Variables (`.env`)**:
    Create a `.env` file in the root directory and add your Supabase credentials (or rely on the prebuilt fallbacks):
    ```env
    VITE_SUPABASE_URL=your_supabase_project_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```
3.  **Boot Development Server**:
    ```bash
    npm run dev
    ```
4.  **Production Build Compilation**:
    ```bash
    npm run build
    ```
    The build outputs static HTML/CSS/JS bundles in `/dist`.
