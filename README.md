# Smart Music Collection & Discovery Platform

A modern, full-stack music playlist platform — built with **React + TypeScript + TanStack Query** on the frontend, **Node + Express + TypeScript** with a clean-architecture backend, and **Supabase Postgres** for data + auth.

Goes beyond basic CRUD: two song-ingestion methods (Manual / YouTube), source-aware analytics, search & filters, dark mode, premium animations, skeleton loaders.

---

## Features

### Core (required by the brief)
- **Authentication** — Supabase email/password signup + login, per-user data isolation
- **Playlists** — create, view, update, delete
- **Songs** — add, edit, remove from playlists
- **Display** — playlists with song count, total duration, recently added

### Song Ingestion — 2 methods
1. **Manual** — title, artist, genre, duration
2. **YouTube URL import** — paste a URL, auto-extract title/channel/thumbnail/duration (with YouTube Data API key) or title/channel/thumbnail via oEmbed (no key required)

Every song stores its `sourceType` (`manual` / `youtube`), `sourceUrl`, `thumbnailUrl`, and `externalId` — used by the UI to render source-aware cards and by analytics to break down song origins.

### Advanced
- **Playlist analytics** — song count, total duration, average song length, top artist, genre distribution (bar chart), **source distribution**, and **recently added** list
- **Global search** — by title, artist, genre across the active playlist
- **Filters** — genre, **source type** (Manual/YouTube)
- **Dark mode** — system / light / dark, persisted in localStorage
- **Premium UI** — Framer Motion stagger animations, skeleton loaders, toast notifications, smooth modal transitions, hover micro-interactions

### Security & quality
- **Row Level Security** — defense-in-depth at the database layer
- **JWT verification** — backend validates Supabase auth tokens on every request via `requireAuth` middleware
- **Zod validation** — every request body & route param is validated at the API boundary
- **Postgres CHECK constraints** — string lengths, duration ranges, enum values enforced at the DB
- **Rate limiting** — 240 requests/min per IP on `/api/*`
- **Structured logging** — pino with HTTP request logging
- **Graceful shutdown** — SIGINT/SIGTERM handling

---

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | React 18 + TypeScript | Industry standard, type-safe |
| Bundler | Vite 6 | Instant HMR, fast builds |
| Styling | Tailwind CSS v4 | Utility-first, dark-mode-ready |
| State / Data | TanStack Query v5 | Caching, optimistic updates, automatic refetch |
| Animations | Framer Motion 11 | Stagger lists, modal transitions, theme toggle |
| Routing | React Router v6 | Standard SPA routing |
| Backend | Node 22 + Express 4 + TypeScript | Clean architecture, fast iteration |
| Database | Supabase Postgres | Managed, scalable, with RLS as safety net |
| Auth | Supabase Auth (frontend) + JWT verify (backend) | Standard pattern |
| Validation | Zod | Single source of truth on the boundary |
| Icons | lucide-react | Tree-shakeable, consistent |
| Notifications | react-hot-toast | Lightweight UX |

---

## Architecture

**Path C — Hybrid:** the frontend is pure UI and talks ONLY to the Express backend. The backend owns all data access, business logic, and external integrations. Supabase is the DB and the auth issuer; the backend verifies JWTs and queries Postgres. RLS remains active as defense-in-depth.

```
React App (Vite + TS + Tailwind + TanStack Query)
   │
   │ HTTPS — JSON — Bearer JWT from Supabase Auth
   ▼
Express BFF (TypeScript)
   ├── Controllers   — thin, map HTTP ↔ DTO
   ├── Services      — business logic (playlist, song, ai, youtube, spotify)
   ├── Repositories  — DB access (Supabase JS SDK)
   ├── DTOs          — Zod schemas + response types
   ├── Middleware    — requireAuth, validate, error, rate limit, logger
   └── Routes        — composition root, dependency injection per request
        │
        ├──▶ Supabase Postgres (playlists, songs, with RLS policies)
        ├──▶ Supabase Auth     (JWT verification via supabase.auth.getUser)
        ├──▶ YouTube Data API  (optional key) or YouTube oEmbed (no key)
        └──▶ Spotify Web API   (optional creds) or Spotify oEmbed (no key)
```

YouTube/Spotify API credentials live only on the backend — the browser never sees them.

---

## Repo Layout

```
Music Playlist Manager/
├── frontend/                    # React app
│   ├── src/
│   │   ├── components/          # UI primitives + feature components
│   │   ├── hooks/               # TanStack Query hooks (usePlaylists, useSongs, useFeatures)
│   │   ├── lib/                 # supabase (auth-only), api client, theme, queryClient, format, validation
│   │   ├── pages/               # Dashboard, PlaylistDetail, Login, Signup
│   │   ├── services/            # Thin typed wrappers over /api endpoints
│   │   ├── types/               # Domain types
│   │   ├── App.tsx, main.tsx, index.css
│   │   └── vite-env.d.ts
│   ├── package.json
│   ├── vite.config.ts            # Proxies /api → http://localhost:3001
│   └── tsconfig*.json
│
├── backend/                     # Express API
│   ├── src/
│   │   ├── config/              # env validation (Zod)
│   │   ├── controllers/         # playlist, song, import, ai
│   │   ├── services/            # business logic per domain
│   │   ├── repositories/        # Supabase queries
│   │   ├── dtos/                # Zod schemas + response types
│   │   ├── middleware/          # auth, validate, error
│   │   ├── routes/              # composition root
│   │   ├── lib/                 # supabase clients, logger
│   │   ├── utils/               # AppError, asyncHandler
│   │   ├── types/               # Express augmentation
│   │   └── server.ts            # entry point
│   ├── package.json
│   └── tsconfig.json
│
├── supabase/
│   ├── schema.sql               # Initial schema + RLS
│   └── migrations/
│       ├── 001_initial_schema.sql
│       └── 002_song_sources.sql # Adds source_type, source_url, thumbnail_url, album, external_id
│
├── docs/
│   ├── TECHNICAL_DESIGN.md      # Architecture decisions + sprint plan
│   └── ASSUMPTIONS.md           # All assumptions made during build
│
└── README.md                    # this file
```

---

## Setup

### Prerequisites
- Node.js 20+ (developed on 22.19.0)
- A free [Supabase](https://supabase.com) project
- Optional: YouTube Data API key (the app falls back to oEmbed without it)

### 1. Clone and install both apps

```bash
git clone <repo-url>
cd "Music Playlist Manager"

cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

### 2. Set up the Supabase database

Open your Supabase project → **SQL Editor** → **New Query** → paste **both** migrations in order:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_song_sources.sql`

This creates `playlists` and `songs` tables, sets up `updated_at` triggers, applies Row Level Security policies, and adds the source-typing columns used by Sprint 4/5 features.

### 3. Configure environment variables

**Backend** — copy `backend/.env.example` to `backend/.env` and fill in:

```env
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

# Required
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-publishable-key
# Optional — without it, backend uses anon key + user JWT (RLS still enforced)
SUPABASE_SERVICE_ROLE_KEY=

# YouTube Data API (optional — falls back to oEmbed, no duration field)
YOUTUBE_API_KEY=
```

**Frontend** — copy `frontend/.env.example` to `frontend/.env` and fill in:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
VITE_API_BASE_URL=/api
```

### 4. Run both servers

In two separate terminals:

```bash
# Terminal 1
cd backend
npm run dev      # http://localhost:3001

# Terminal 2
cd frontend
npm run dev      # http://localhost:5173
```

Vite proxies `/api/*` to the backend, so the frontend never hits a CORS wall.

### 5. Sign up

Visit `http://localhost:5173/signup`, create an account, and start building playlists.

> If "Confirm email" is enabled in Supabase Auth settings, you'll need to click the link in your inbox before logging in. For a quick local demo, disable email confirmation in the Supabase dashboard.

---

## API Reference

All endpoints are prefixed with `/api`. All resource endpoints require `Authorization: Bearer <jwt>` (Supabase access token).

### Health & discovery
- `GET /api/health` — uptime check (public)
- `GET /api/features` — which optional features are configured (public)

### Playlists
- `GET /api/playlists` — list (with song count + total duration per playlist)
- `POST /api/playlists` — create
- `GET /api/playlists/:id` — get
- `PUT /api/playlists/:id` — update
- `DELETE /api/playlists/:id` — delete (cascade-deletes songs)
- `GET /api/playlists/:id/analytics` — full analytics object

### Songs
- `GET /api/playlists/:playlistId/songs` — list songs in a playlist
- `POST /api/playlists/:playlistId/songs` — add one song
- `POST /api/playlists/:playlistId/songs/batch` — add many songs (used by AI bulk-add)
- `PUT /api/songs/:id` — update
- `DELETE /api/songs/:id` — delete

### Import (URL ingestion)
- `POST /api/import/youtube` — `{ url }` → imported song preview

> The backend also exposes `POST /api/import/spotify` (Spotify oEmbed / Web API) for future use, but it is hidden from the current UI.

Standard response envelope:
```jsonc
// success
{ "success": true, "data": <payload> }

// error
{ "success": false, "error": { "code": "BAD_REQUEST", "message": "…", "details": {…} } }
```

---

## Validation & Error Handling

- **Frontend** — every form is validated client-side via Zod (`frontend/src/lib/validation.ts`). Field-level error messages render under each input.
- **Backend** — every request body / params is validated server-side via the same `validate(schema)` middleware. 400 responses include structured `details`.
- **Database** — Postgres `CHECK` constraints catch bad data even if validation is bypassed.
- **Async errors** — every Supabase / fetch call is wrapped in `try/catch`; `AppError` instances carry status code + machine-readable code + user-facing message.
- **Centralised error middleware** — converts known errors to JSON; unknown errors are logged and returned as a generic 500.
- **Loading / empty / error states** — every async surface (Dashboard, PlaylistDetail) renders distinct loading (skeleton), empty (with action), and error (with retry) states.
- **Confirmation dialogs** — destructive actions (delete playlist, remove song) require explicit confirmation.

---

## Scripts

### Backend (`cd backend`)
| Command | Description |
|---|---|
| `npm run dev` | Start Express with `tsx watch` (auto-reload) |
| `npm run build` | Compile TS to `dist/` |
| `npm start` | Run compiled production build |
| `npm run lint` | TS type-check (no emit) |

### Frontend (`cd frontend`)
| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server on port 5173 |
| `npm run build` | Type-check + production build to `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | TS type-check (no emit) |

---

## AI-Assisted Development

### Tools used
- **Claude Code (Anthropic)** — primary co-pilot for the entire project. Drove sprint planning, scaffolding, schema design, and large refactors.

### How AI helped during development
- **Sprint planning** — three sprint plans (Sprints 1–3 for the v1 Supabase-only build, then Sprints 1–6 for the v2 platform rebuild) were drafted with Claude before code was written. The technical-design doc (`docs/TECHNICAL_DESIGN.md`) was produced by a specialised `fullstack-developer` sub-agent.
- **Scaffolding** — generated the full Vite + React + TS + Tailwind project layout, then the Express + clean-architecture backend with consistent module boundaries.
- **Schema design** — drafted the Postgres tables with constraints, indexes, `updated_at` triggers, and RLS policies; every line reviewed for correctness.
- **TypeScript types** — kept domain types consistent across frontend services, hooks, components, and backend DTOs.
- **Repetitive UI** — generated form modals, skeleton loaders, dark-mode class additions across many components in batched edits.
- **Edge-case logic** — duration parser (`3:45` ↔ seconds), YouTube/Spotify URL parsers, analytics aggregator — drafted then refined.
- **README + design doc** — drafted by Claude, edited for accuracy.

### Workflow
1. Asked Claude to draft a sprint plan with sprints sized for shippability between checkpoints.
2. Iterated through Sprints 1 → 5, type-checking after every meaningful change to keep type drift to zero.
3. Manually verified the running app in the browser between sprints (login, signup, CRUD, dark mode toggle).
4. Used a sub-agent to produce the technical design doc with a clean context window.

### Challenges encountered
- **Architecture pivot mid-project** — initial build was frontend-only with Supabase RLS as security boundary. User requested a "real" backend with clean architecture. Pivoted to Path C (Express BFF + Supabase as DB), preserving the working auth + DB but moving all data calls behind the API. Required redoing types from snake_case to camelCase and replacing services with TanStack Query hooks.
- **Tailwind v4 vs v3** — v4 ships with `@tailwindcss/vite` and `@theme` blocks in CSS instead of a JS config. Initial drafts used v3 patterns; fixed.
- **Per-request DI** — needed a clean way to inject a request-scoped Supabase client into controllers (since the JWT differs per request). Settled on a small `attachContainer` middleware that builds a fresh repo/service/controller chain per request and stashes it on `res.locals`.
- **Stale `updated_at` columns + RLS** — needed triggers and per-table policies for both `SELECT` and `INSERT/UPDATE/DELETE`.

### What AI didn't do
- **Architecture decisions** — Path C (BFF + Supabase) vs Path A (Supabase-direct) vs Path B (Express + SQLite) was a human call after weighing tradeoffs. AI surfaced the options.
- **Manual testing** — every flow (signup, login, playlist CRUD, song CRUD, URL imports, AI generation, dark mode) was driven manually in the browser.

---

## Future Roadmap (out of scope today)

- Drag-to-reorder songs (the `position` column already supports it)
- Playlist sharing & collaborative editing
- Spotify playback embed
- Apple Music integration
- Recommendation engine with collaborative filtering
- Mobile native app

---

## License

MIT. Built as a case-study submission.
