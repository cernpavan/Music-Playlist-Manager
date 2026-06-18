

# Smart Music Collection & Discovery Platform — Technical Design

> Status: APPROVED. Implementation in progress.
> Author hat: principal engineer pitch. Reviewer: project owner.
> Companion to `README.md`.

---

## Decision log (2026-06-18)

| Decision | Resolution |
|---|---|
| Architecture path | **Path C (hybrid)** — frontend talks ONLY to Express backend; backend owns all data access via Supabase Postgres. Strictly enforces Controllers/Services/Repositories/DTOs. Supersedes §2's Path A/B comparison. |
| Frontend / DB coupling | Frontend has no Supabase data client. Only Supabase Auth SDK remains (for login/JWT). |
| AI provider | **OpenAI** (gpt-4o-mini default) via backend, not Anthropic. |
| Spotify / YouTube keys | User will supply if available; oEmbed fallbacks if not. |
| Repo layout | `frontend/` + `backend/` siblings under repo root. |

Everything below §2 still applies; only the architecture diagram is upgraded to Path C (Express BFF in front of Supabase Postgres, frontend stateless).

---

## 1. Executive summary

We are evolving the existing **Music Playlist Manager** (Vite + React 18 + TS + Tailwind v4 + Supabase, end-to-end working) into a **Smart Music Collection & Discovery Platform**: same CRUD core, plus four ingestion methods (manual / YouTube / Spotify / AI), source-aware UI, smart recommendations, global search, advanced filters, a premium dark-mode interface, and an AI enhancement layer.

The single biggest decision is **architectural**: the new PRD literally specifies *"Node + Express + TS backend + SQLite"*, while the working code is *Supabase-direct with RLS*. These are mutually exclusive. **The recommended path is to keep Supabase and add a thin Express BFF only for the things the browser cannot safely do** (YouTube/Spotify/Anthropic key-bearing calls). This preserves the working auth + database + RLS, hits every PRD feature, and ships in ~5 focused sprints instead of rewriting backend + auth + migrations from scratch.

The gap from today's code: no source typing, no external ingestion, no AI, no dark mode, no React Query, no Framer Motion, no global search, no command palette, weak skeleton/empty/error system. All of that is additive — nothing in today's stack needs to be torn out under Path A.

---

## 2. The architectural fork

### Path A — Keep Supabase, add thin Express BFF (RECOMMENDED)

Frontend continues to talk to Supabase directly for everything CRUD + auth + RLS. A small Node + Express + TS service exists **only** as a Backend-For-Frontend to proxy three things that must not run client-side:

- YouTube Data API v3 calls (key bearer; if we use oEmbed only, even this becomes optional)
- Spotify Web API Client Credentials flow (client secret cannot ship in a browser bundle)
- Anthropic API calls for AI features (API key bearer, rate-limit shielding, prompt hardening)

The BFF is stateless, ~300–500 lines total, deployed as a single container or serverless functions. It validates the caller's Supabase JWT before doing anything expensive.

### Path B — Pivot to Express + SQLite (PRD-literal)

Replace Supabase entirely. Express + better-sqlite3 + Drizzle/Kysely for SQL. Roll our own JWT auth (bcrypt + jose), our own session refresh, our own RLS-equivalent (every query joins `user_id`). Hand-write migrations. Re-write every existing service file to call the new REST API.

### Side-by-side decision table

| Dimension | Path A (Supabase + BFF) | Path B (Express + SQLite) |
|---|---|---|
| **Auth** | Keep working Supabase Auth (JWT, refresh, email confirm) | Build from scratch: bcrypt + JWT issuance + refresh tokens + middleware |
| **Authorization** | RLS already enforces per-user isolation at DB | Manual `WHERE user_id = ?` in every repository method (one omission = data leak) |
| **DB** | Postgres (production-grade, JSON, full-text, future scale) | SQLite (single file, easy local, no concurrent writers at scale) |
| **Migrations** | Append delta to `supabase/schema.sql`, run in Studio | Write up/down scripts, add a runner (e.g. `drizzle-kit`, `node-pg-migrate` style) |
| **Code thrown away** | None of the existing frontend services — they're still typed wrappers, just gain BFF calls | All of `src/services/*`, `src/lib/auth.tsx`, `src/lib/supabase.ts`; replace with `src/lib/api-client.ts` |
| **New code to write** | ~500-line BFF, schema delta, ingestion + AI services | Full Express app (auth, repos, controllers, DTOs, validators, middleware, error handler, migration runner) + frontend rewrite of all data calls |
| **Time to first new feature shipped** | ~Sprint A end (visual polish) — already shippable | Sprint A spent on auth rebuild; first PRD feature lands Sprint C+ |
| **Estimated total hours** | ~55–75h to all PRD features | ~110–160h (auth + migration alone is 30–40h) |
| **Failure modes** | Vendor lock-in to Supabase, RLS bugs hard to debug | Auth bugs become P0 security incidents, you own them |
| **Operational cost** | Supabase free tier covers project; BFF on Fly/Render free tier | Same hosting cost, but you own incident response for auth |
| **Demonstrates** | Modern Supabase-native architecture + BFF discipline | Classic 3-tier stack + auth from first principles |
| **Maps to PRD literal text** | Partial (uses Postgres not SQLite, Supabase not raw Express) | 100% literal match |

### Recommendation: **Path A**

Reasoning:
1. **The PRD text describes a default stack, not a hard constraint** ("Stated stack" — the user themselves asked us to evaluate the conflict). The spec's *real* goals — clean architecture, SOLID, extensibility, production-quality — are satisfied by Path A more cleanly because we don't waste sprints rebuilding solved problems.
2. **Auth and RLS are the hardest parts of any multi-user app.** Supabase has them solved, audited, and free. Rebuilding them for a case-study is busywork that *adds risk* without adding signal about senior-level thinking. Senior-level thinking *is* knowing what not to build.
3. **The PRD's interesting features are ingestion + AI + UX.** Those need engineering time. Don't burn the budget on auth.
4. **A thin BFF demonstrates BFF/SOLID/Controllers-Services-Repositories-DTOs cleanly** — you still get to show the layered backend pattern the PRD asks for, scoped to where it adds real value (secrets, rate limits, prompt construction).

If the reviewer is dogmatic that the backend must be Express + SQLite, Path B is documented below (§4.B) and we can switch — but be honest about the cost.

---

## 3. Open decisions the user must make before we code

Each decision below blocks implementation. Mark a choice and we proceed.

| # | Decision | Options | Recommendation | What you must provide |
|---|---|---|---|---|
| 1 | **Architecture path** | A (Supabase + BFF) / B (Express + SQLite) | **A** | If A: confirm Supabase project stays. If B: confirm you accept ~2x effort. |
| 2 | **Auth strategy** | Keep Supabase Auth / Roll own JWT / No auth (demo) | **Keep Supabase Auth** | Nothing — already working. |
| 3 | **YouTube ingestion** | oEmbed (no key, no duration) / Data API v3 (key + 10k quota/day, duration via `videos.list`) | **Data API v3 via BFF** for full fidelity; oEmbed fallback if no key. | `YOUTUBE_API_KEY` env var on BFF only. |
| 4 | **Spotify ingestion** | oEmbed (no key, limited) / Web API Client Credentials (key+secret, rich) | **Client Credentials via BFF** | `SPOTIFY_CLIENT_ID` + `SPOTIFY_CLIENT_SECRET` on BFF only. |
| 5 | **AI provider** | Anthropic Claude / OpenAI / Mock-only | **Anthropic `claude-haiku-4-5-20251001` via BFF** (fast, cheap, JSON-mode reliable) | `ANTHROPIC_API_KEY` on BFF only. |
| 6 | **Dark mode UX** | System-default only / Manual toggle only / Both | **Both** (`system` → `light` → `dark` tri-state, persisted in `localStorage`) | None. |
| 7 | **React Query (TanStack Query v5)** | Introduce now / Defer | **Introduce now** in Sprint B — every new feature benefits (caching, retries, optimistic updates, infinite scroll). | Approve adding `@tanstack/react-query`. |
| 8 | **Animation library** | Framer Motion / CSS-only / tailwindcss-animate | **Framer Motion** for list/modal; CSS for hover micro-interactions | Approve adding `framer-motion`. |
| 9 | **Command palette (Cmd-K)** | Yes / No | **Yes** (Sprint G); use `cmdk` library — small, accessible, headless | Approve adding `cmdk`. |
| 10 | **Recommendations source** | AI-only / Heuristic-only / Both | **Both, layered**: cheap heuristic (same artist / same genre, top-N from existing songs) by default; AI recommendation as an explicit "Get smart suggestions" button to control cost. | None. |

> **Default action if reviewer doesn't respond per decision:** apply the recommendation. Note in the PR description.

---

## 4. Target architecture

### 4.A. Path A (recommended)

```
┌─────────────────────────────────────────────────────────────────────┐
│  Browser  (Vite + React 18 + TS + Tailwind v4 + TanStack Query v5)  │
│                                                                     │
│  features/                                                          │
│    playlists/   songs/   import/   ai/   search/                    │
│  components/   hooks/   lib/   pages/   types/                      │
│                                                                     │
└────────┬─────────────────────────────────────────┬──────────────────┘
         │ Supabase JS SDK (CRUD + Auth)           │ fetch (BFF calls)
         │  cookies / localStorage JWT             │  Authorization: Bearer <Supabase JWT>
         ▼                                         ▼
┌─────────────────────────────┐    ┌─────────────────────────────────────┐
│  Supabase                   │    │  BFF — Express + TS                 │
│   ├─ Auth (JWT)             │    │   POST /api/import/youtube          │
│   └─ Postgres + RLS         │    │   POST /api/import/spotify          │
│       playlists, songs      │    │   POST /api/ai/generate-playlist    │
│       (new) source_type,    │    │   POST /api/ai/recommend            │
│       source_url, etc.      │    │   POST /api/ai/suggest-name         │
└─────────────────────────────┘    │                                     │
                                   │  src/                               │
                                   │   controllers/  (HTTP entry)        │
                                   │   services/     (business logic)    │
                                   │   repositories/ (Supabase admin     │
                                   │                  client OR cache)   │
                                   │   dtos/         (request/response   │
                                   │                  TS types)          │
                                   │   validators/   (zod schemas)       │
                                   │   middleware/   (auth, rate-limit,  │
                                   │                  error, cors)       │
                                   │   integrations/ (youtube, spotify,  │
                                   │                  anthropic clients) │
                                   │   config/       (env, constants)    │
                                   │   utils/        (logger, errors)    │
                                   └─────────────────────────────────────┘
                                              │
                                              ▼
                                      External APIs:
                                       YouTube Data API v3
                                       Spotify Web API
                                       Anthropic Messages API
```

### 4.B. Path B alternative (if reviewer insists)

```
┌─────────────────────────────────────────────────────────────────────┐
│  Browser  (Vite + React + TS + Tailwind + TanStack Query)           │
│   src/lib/api-client.ts  → all data via fetch /api/...              │
└──────────────────────────┬──────────────────────────────────────────┘
                           │ HTTP + JWT cookie (httpOnly)
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Express + TS  (single server, layered)                             │
│   routes/      /auth /playlists /songs /import /ai /search          │
│   controllers/ thin HTTP wrappers, zod-validated                    │
│   services/    business rules                                       │
│   repositories/ better-sqlite3 statements, prepared                 │
│   middleware/  auth (jose verify), error, rate-limit, cors          │
│   migrations/  sql files run by a small runner                      │
│   db/          better-sqlite3 connection, WAL mode                  │
└─────────────────────────────────────────────────────────────────────┘
                           │
                           ▼
                    SQLite file (./data/app.db)
```

### Frontend folder structure (both paths)

Feature-folder pattern. Components that span features stay in `components/`.

```
src/
  app/
    App.tsx              # routes
    providers.tsx        # QueryClientProvider, AuthProvider, ThemeProvider, Toaster
    router.tsx
  features/
    playlists/
      api.ts             # TanStack Query hooks: usePlaylistsQuery, useCreatePlaylistMutation
      components/        # PlaylistCard, PlaylistFormModal, PlaylistHeader
      hooks/             # useSelectedPlaylist, usePlaylistAnalytics
      types.ts
    songs/
      api.ts
      components/        # SongCard (replaces SongRow), SongFormModal, SourceBadge
      hooks/
      types.ts
    import/
      youtube/           # UrlInput, PreviewCard, useYoutubeImport
      spotify/           # UrlInput, PreviewCard, useSpotifyImport
      manual/            # ManualEntryForm
      AddSongDialog.tsx  # tabbed: Manual | YouTube | Spotify | AI
    ai/
      generate/          # PromptInput, SuggestionList, useGeneratePlaylist
      recommend/         # RecommendationsPanel, useRecommendations
      naming/            # useSuggestName
    search/
      CommandPalette.tsx # Cmd-K global search
      useGlobalSearch.ts
    auth/
      Login.tsx, Signup.tsx, ProtectedRoute.tsx
  components/            # cross-feature primitives
    Button.tsx, Modal.tsx, ConfirmDialog.tsx, EmptyState.tsx,
    Spinner.tsx, Skeleton.tsx, ThemeToggle.tsx, SourceIcon.tsx
  hooks/                 # cross-cutting: useDebounce, useMediaQuery, useTheme
  lib/
    supabase.ts          # unchanged
    auth.tsx             # unchanged
    queryClient.ts       # new
    bff.ts               # new: typed fetch wrapper for BFF
    format.ts            # extended (formatRelativeShort, etc.)
    validation.ts        # extended (importUrlSchema, aiPromptSchema)
    theme.ts             # new: tri-state theme provider
  types/
    domain.ts            # Playlist, Song, SourceType, etc.
    api.ts               # BFF request/response DTOs
  pages/
    Dashboard.tsx, PlaylistDetail.tsx, Login.tsx, Signup.tsx
  index.css              # extended @theme block for dark mode tokens
  main.tsx
```

### Backend folder structure (both paths — same shape, different impl)

```
server/                          # new top-level folder, separate package.json
  src/
    app.ts                       # express app composition
    server.ts                    # http listener
    config/
      env.ts                     # zod-validated env loader
      constants.ts
    routes/
      index.ts
      import.routes.ts
      ai.routes.ts
      (B-only) auth.routes.ts, playlists.routes.ts, songs.routes.ts, search.routes.ts
    controllers/
      youtubeImport.controller.ts
      spotifyImport.controller.ts
      aiPlaylist.controller.ts
      aiRecommend.controller.ts
      aiNaming.controller.ts
    services/                    # business logic, no HTTP, no DB driver
      youtubeImport.service.ts
      spotifyImport.service.ts
      aiPlaylist.service.ts
      aiRecommend.service.ts
    repositories/                # data access only
      (A) playlistReadRepo.ts    # uses supabase service-role for AI grounding only
      (B) playlist.repo.ts, song.repo.ts, user.repo.ts
    integrations/                # outbound API clients
      youtube.client.ts
      spotify.client.ts
      anthropic.client.ts
    dtos/                        # request/response TS types (shared with FE via paths or build step)
      youtube.dto.ts
      spotify.dto.ts
      ai.dto.ts
    validators/                  # zod schemas matching dtos
      *.schema.ts
    middleware/
      auth.middleware.ts         # verify Supabase JWT (A) or own JWT (B)
      error.middleware.ts        # unified error → JSON
      rateLimit.middleware.ts    # express-rate-limit per-IP + per-user
      cors.middleware.ts
      requestId.middleware.ts
    utils/
      logger.ts                  # pino
      errors.ts                  # AppError, ValidationError, etc.
      result.ts                  # neverthrow-style Result type (optional)
  package.json
  tsconfig.json
  .env.example
```

> **Shared types**: keep DTOs duplicated by hand for now (10 types) rather than introduce a monorepo. Add a `packages/shared` later if it pays for itself. Avoid premature monorepo.

---

## 5. Data model

### 5.A. Path A — Postgres delta (append to `supabase/schema.sql`)

Existing tables stay. Add columns and check constraints; do NOT drop anything.

```sql
-- =====================================================
-- Sprint C migration: source typing + rich metadata
-- =====================================================

alter table public.songs
  add column if not exists source_type text not null default 'manual'
    check (source_type in ('manual','youtube','spotify','ai')),
  add column if not exists source_url text
    check (source_url is null or char_length(source_url) <= 2048),
  add column if not exists thumbnail_url text
    check (thumbnail_url is null or char_length(thumbnail_url) <= 2048),
  add column if not exists album text
    check (album is null or char_length(album) <= 200),
  add column if not exists external_id text
    check (external_id is null or char_length(external_id) <= 128);

create index if not exists songs_source_type_idx on public.songs(source_type);
create index if not exists songs_external_id_idx on public.songs(external_id);

-- Full-text-ish global search: GIN trigram for ILIKE speed
create extension if not exists pg_trgm;
create index if not exists songs_title_trgm_idx
  on public.songs using gin (title gin_trgm_ops);
create index if not exists songs_artist_trgm_idx
  on public.songs using gin (artist gin_trgm_ops);
create index if not exists playlists_name_trgm_idx
  on public.playlists using gin (name gin_trgm_ops);
```

**Recommendations:** compute **on-the-fly**, not persisted.
- Heuristic recommendations (same artist / same genre, top-N) are a single SQL query — no caching needed.
- AI recommendations are user-triggered (button click), cost-controlled, and cached in TanStack Query for the session. Persisting them adds invalidation complexity (when songs change, the cache lies) for no real win.
- If usage data proves AI calls are expensive at scale, add a `ai_suggestion_cache(playlist_id, prompt_hash, suggestions, created_at, ttl)` table in a future sprint. Don't build it now.

**Recently added** is just `select * from songs where ... order by created_at desc limit N` — no schema change.

### 5.B. Path B — SQLite equivalent (delta only)

```sql
-- after the existing playlists / songs / users tables…

alter table songs add column source_type text not null default 'manual'
  check (source_type in ('manual','youtube','spotify','ai'));
alter table songs add column source_url text;
alter table songs add column thumbnail_url text;
alter table songs add column album text;
alter table songs add column external_id text;

create index if not exists songs_source_type_idx on songs(source_type);
create index if not exists songs_external_id_idx on songs(external_id);

-- SQLite has no trigram; use FTS5 virtual table for search
create virtual table if not exists songs_fts using fts5(
  title, artist, album, genre,
  content='songs', content_rowid='rowid'
);
-- triggers to keep FTS in sync (insert/update/delete)
```

### Updated TypeScript domain type

```ts
// src/types/domain.ts
export type SourceType = 'manual' | 'youtube' | 'spotify' | 'ai';

export interface Song {
  id: string;
  playlist_id: string;
  title: string;
  artist: string;
  genre: string | null;
  duration: number;
  position: number;
  source_type: SourceType;
  source_url: string | null;
  thumbnail_url: string | null;
  album: string | null;
  external_id: string | null;
  created_at: string;
  updated_at: string;
}
```

Existing `Playlist`, `PlaylistAnalytics`, `PlaylistWithStats` unchanged. `PlaylistAnalytics` gains `topGenre: string | null` to satisfy the PRD's "top genre" requirement (today's analytics expose `genreDistribution` but no scalar top; one-liner add).

---

## 6. BFF API contracts

Common conventions:
- All endpoints require `Authorization: Bearer <supabase access token>`. Middleware verifies via Supabase's JWKS (or `supabase.auth.getUser(token)`).
- All responses are `application/json`.
- All errors use the shape below.
- Idempotency: `POST /api/import/*` is naturally idempotent in effect (it returns metadata, doesn't mutate). `POST /api/ai/*` is non-idempotent (different generations possible). Clients deduplicate via TanStack Query keys.
- Rate limiting: 30 req/min per IP for `/import/*`, 10 req/min per user for `/ai/*`. Implemented via `express-rate-limit` with an in-memory store for now, swap to Redis later.

### Error envelope

```ts
interface ApiError {
  error: {
    code: 'BAD_REQUEST' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND'
        | 'RATE_LIMITED' | 'UPSTREAM_UNAVAILABLE' | 'INTERNAL';
    message: string;                  // user-safe
    details?: Record<string, unknown>; // dev-only, omitted in prod
    requestId: string;
  };
}
```

### Endpoints

#### `POST /api/import/youtube`

```ts
// Request
interface YoutubeImportRequest { url: string; }

// Response
interface YoutubeImportResponse {
  title: string;
  channel: string;
  thumbnail: string;     // https URL, prefer maxres → hq → mq
  externalId: string;    // YouTube video id
  durationSeconds: number;
  sourceUrl: string;     // canonical https://www.youtube.com/watch?v=...
}
```

Behaviour:
1. Parse `url` → extract video id (support `youtube.com/watch`, `youtu.be/`, `youtube.com/shorts/`).
2. If `YOUTUBE_API_KEY` set: `videos.list?part=snippet,contentDetails&id=...` — gives title, channel, thumbnail, ISO-8601 duration. Parse duration.
3. If not set: oEmbed (`https://www.youtube.com/oembed?url=...&format=json`) — no duration; return `durationSeconds: 0` and have UI prompt user to enter manually.
4. Errors: invalid URL → 400 `BAD_REQUEST`; YouTube 404 → 404; quota exceeded → 503 `UPSTREAM_UNAVAILABLE`.

#### `POST /api/import/spotify`

```ts
interface SpotifyImportRequest { url: string; }

interface SpotifyImportResponse {
  title: string;
  artist: string;        // joined " & " for multi-artist
  album: string;
  albumCover: string;    // 640px image URL
  durationSeconds: number;
  externalId: string;    // Spotify track id
  sourceUrl: string;     // canonical https://open.spotify.com/track/...
}
```

Behaviour:
1. Parse `url` → extract track id (support `open.spotify.com/track/...` and `spotify:track:...`).
2. Get app token via Client Credentials (`POST https://accounts.spotify.com/api/token`). Cache token in-memory for `expires_in - 60s`.
3. `GET https://api.spotify.com/v1/tracks/{id}` → map fields.
4. Errors: invalid URL → 400; Spotify 404 → 404; 401 token refresh → retry once, then 503.

#### `POST /api/ai/generate-playlist`

```ts
interface GeneratePlaylistRequest {
  prompt: string;        // 1–500 chars
  count?: number;        // 1–20, default 10
}

interface AiSongSuggestion {
  title: string;
  artist: string;
  genre: string | null;
  durationSeconds: number;  // model best-guess, user can edit
}

interface GeneratePlaylistResponse {
  suggestions: AiSongSuggestion[];
  disclaimer: 'AI-generated; songs may be inexact. Verify before adding.';
}
```

Behaviour:
1. Validate prompt with zod.
2. Send to Anthropic Messages API, `claude-haiku-4-5-20251001`, `max_tokens: 1024`, `temperature: 0.7`. System prompt instructs **strict JSON output** matching the response schema.
3. Parse, validate with zod. On parse failure: retry once with stricter system prompt; if still invalid, return 502 `UPSTREAM_UNAVAILABLE`.
4. Never auto-insert into DB. Always returned to client for explicit user confirmation.

#### `POST /api/ai/recommend`

```ts
interface RecommendRequest {
  playlistId: string;          // for grounding
  seedTitles: Array<{ title: string; artist: string; genre?: string | null }>;
  count?: number;              // 1–10, default 5
}

interface RecommendResponse {
  suggestions: AiSongSuggestion[];
  disclaimer: string;
}
```

Behaviour:
1. Validate, check `seedTitles.length` between 1 and 50 (truncate if more).
2. Prompt: "Given these songs the user already likes, recommend N similar songs (same artists, similar genres, related artists)."
3. Same JSON-output + retry pattern as generate.

#### `POST /api/ai/suggest-name`

```ts
interface SuggestNameRequest {
  songs: Array<{ title: string; artist: string; genre?: string | null }>;
}

interface SuggestNameResponse {
  name: string;          // ≤ 60 chars
  description: string;   // ≤ 300 chars
}
```

Behaviour: single call, low temp (0.4), strict JSON.

### Auth middleware sketch (Path A)

```ts
// server/src/middleware/auth.middleware.ts (sketch only — do not implement yet)
export async function requireUser(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next(new AppError('UNAUTHORIZED'));
  const token = header.slice(7);
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) return next(new AppError('UNAUTHORIZED'));
  req.user = { id: data.user.id, email: data.user.email };
  next();
}
```

---

## 7. UI design system

### Inspirations and stance

| Source | What we steal | What we drop |
|---|---|---|
| **Spotify** | Album-art-led song cards, dense dark surfaces, hover-reveal actions | The aggressive green; we go indigo/violet |
| **Linear** | Cmd-K palette, motion polish, keyboard-first feel, tight typography | The icy blue; we keep our brand |
| **Notion** | Hierarchical sidebar (later), calm spacing, restraint on color | Block editor — not in scope |
| **Apple Music** | Soft gradients on hero areas, refined typography | Skeuomorphic vinyl — not in scope |

### Design tokens (extends current `@theme` block)

```css
@theme {
  /* typography */
  --font-sans: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-display: 'Inter', ui-sans-serif, system-ui, sans-serif;

  /* brand */
  --color-brand-50:  #eef2ff;
  --color-brand-100: #e0e7ff;
  --color-brand-500: #6366f1;
  --color-brand-600: #4f46e5;
  --color-brand-700: #4338ca;

  /* light surface (semantic, drives most components) */
  --color-bg:         #f8fafc;   /* slate-50 */
  --color-surface:    #ffffff;
  --color-surface-2:  #f1f5f9;   /* slate-100 */
  --color-border:     #e2e8f0;   /* slate-200 */
  --color-text:       #0f172a;   /* slate-900 */
  --color-text-muted: #64748b;   /* slate-500 */

  /* radii */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-xl: 22px;

  /* motion */
  --ease-out-soft: cubic-bezier(.2,.7,.2,1);
  --dur-fast: 120ms;
  --dur-base: 180ms;
  --dur-slow: 280ms;
}

/* dark scheme — applied via `class="dark"` on <html> via ThemeProvider */
.dark {
  --color-bg:         #0b1020;   /* near-black indigo */
  --color-surface:    #111827;   /* slate-900 */
  --color-surface-2:  #1f2937;   /* slate-800 */
  --color-border:     #1f2937;
  --color-text:       #e2e8f0;   /* slate-200 */
  --color-text-muted: #94a3b8;   /* slate-400 */
}
```

Tailwind v4 utility usage: prefer the semantic vars (`bg-[var(--color-surface)]`) or define a small Tailwind plugin step to expose them as `bg-surface` / `text-muted`. The latter is cleaner; recommend a one-time `@utility` definition in `index.css`.

### Motion timings (exact, for Framer Motion)

| Surface | Animation | Duration | Easing | Stagger |
|---|---|---|---|---|
| List item enter | opacity + y(8 → 0) | 180ms | out-soft | 30ms |
| List item exit | opacity + y(0 → -4) | 120ms | out-soft | — |
| Modal open | scale(.96 → 1) + opacity | 220ms | out-soft | — |
| Modal close | scale(1 → .98) + opacity | 140ms | out-soft | — |
| Toast | y(8 → 0) + opacity | 200ms | out-soft | — |
| Drag reorder | layout transition | 220ms | out-soft | — |
| Hover (card lift) | translateY(-2px) + shadow | 120ms | CSS only | — |
| Theme switch | bg transition | 200ms | linear | — |

### Component inventory

| Component | New / Refactor | Notes |
|---|---|---|
| `SongCard` (replaces `SongRow`) | New, with variants | One component, `source_type` drives left-rail visual: manual = music note icon; youtube = red play badge + thumbnail; spotify = green icon + album cover; ai = sparkle icon. |
| `SourceBadge` | New | Pill: `Manual` / `YouTube` / `Spotify` / `AI` |
| `Skeleton`, `SkeletonCard`, `SkeletonList` | New | Used during TanStack Query `isPending`. |
| `ThemeToggle` | New | Tri-state cycle: system → light → dark. Sun/moon/auto icons. |
| `CommandPalette` (Cmd-K) | New | `cmdk` library, surfaces global search results across playlists / songs / artists / genres. **Recommended yes** — it's the single highest-signal "principal-feel" feature for low effort. |
| `AddSongDialog` | New | Tabs: Manual / YouTube URL / Spotify URL / AI generate. |
| `PreviewCard` (YouTube/Spotify variants) | New | Shown after URL paste, before confirm-add. |
| `AiSuggestionList` | New | Render AI results with checkbox to add selectively. |
| `PlaylistFormModal`, `SongFormModal`, `ConfirmDialog`, `Modal`, `EmptyState`, `Button`, `Spinner` | Refactor to dark-mode-aware classes | Tokens already abstract the colors — change is mostly mechanical. |
| `AnalyticsPanel` | Extend with `topGenre` + `recentlyAdded` strip | Add a "Last added" mini list of 5 most recent songs. |
| `SongFilters` | Extend with `sourceType` + `durationRange` + `artist` | Was search + genre only. |
| `Sidebar` (optional) | Defer to Sprint G | Not strictly required; top nav suffices initially. |

### Animation library decision: Framer Motion

Reasoning: TanStack Query + Framer Motion's `AnimatePresence` is the canonical combo for "list reorder + add + remove" smoothness. CSS-only locks us out of exit animations on unmount. `tailwindcss-animate` is fine but limited and we'd still want Framer Motion for the modal/drag cases. One library covers all.

CSS-only stays for: hover lifts, focus rings, toggle thumb slides — anything that doesn't need React to know about it.

---

## 8. Sprint plan

Each sprint is independently shippable. The app continues to work after every sprint.

### Sprint A — Visual upgrade (no functional change)
- **Scope**: dark mode tokens, `ThemeProvider` + `ThemeToggle`, skeleton components, Framer Motion install + add list/modal animations, refine typography, refine spacing.
- **Deliverables**: every existing surface (Dashboard, PlaylistDetail, Login, Signup) supports dark mode and animates list/modal transitions.
- **Done when**: app looks "premium" in both themes, theme persists, zero feature regressions, Lighthouse a11y still ≥ 95.
- **Estimate**: 8–10h.

### Sprint B — React Query + feature folders
- **Scope**: introduce TanStack Query v5, migrate `playlistService` / `songService` calls to query hooks (`usePlaylistsQuery`, `useCreatePlaylistMutation`, etc.); reorganize into `src/features/*` folders. Keep service files but call them from hooks. Optimistic updates for create/delete.
- **Deliverables**: every page consumes data via hooks; query cache used; refactor passes typecheck.
- **Done when**: existing flows still work, manual `useState/useEffect`-loaded data is gone, optimistic create+delete demoable.
- **Estimate**: 10–12h.

### Sprint C — Schema migration + source typing plumbing
- **Scope**: ship the `songs` ALTER DDL; extend types; render `SourceBadge` on `SongCard`; show thumbnails when present; updated analytics (topGenre + recentlyAdded). No new ingestion paths yet — every existing song is `source_type='manual'`.
- **Deliverables**: schema migrated in Supabase; UI source-aware.
- **Done when**: existing songs unaffected, badges render correctly, dark-mode passes for new components.
- **Estimate**: 6–8h.

### Sprint D — BFF + YouTube import
- **Scope**: stand up `server/` Express app, env config, error middleware, auth middleware, rate limit; implement `/api/import/youtube` (Data API v3 with oEmbed fallback); FE: AddSongDialog YouTube tab, URL paste, preview card, confirm-add.
- **Deliverables**: BFF running locally (`npm run dev` in `server/`); FE wired.
- **Done when**: pasting a YouTube URL produces a preview, confirming inserts a song with `source_type='youtube'`, thumbnail visible, error states covered.
- **Estimate**: 10–12h.

### Sprint E — Spotify import
- **Scope**: Spotify Client Credentials integration; `/api/import/spotify`; FE Spotify tab in AddSongDialog; rich preview card with album cover.
- **Deliverables**: same UX as YouTube, for Spotify.
- **Done when**: pasted track URLs produce rich previews, confirm-add inserts row with `source_type='spotify'`, token caching works (verifiable via no repeat token calls within expiry).
- **Estimate**: 8–10h.

### Sprint F — AI features
- **Scope**: Anthropic client; `/api/ai/generate-playlist`, `/api/ai/recommend`, `/api/ai/suggest-name`; FE AI generate tab; "Smart recommendations" panel on PlaylistDetail; "Suggest name" button on PlaylistFormModal.
- **Deliverables**: end-to-end AI flows usable with kill-switch env var to mock all AI when no key.
- **Done when**: generate produces N suggestions user can select-then-add; recommend uses existing songs as seeds; suggest-name auto-fills form; disclaimer visible; rate-limit headers respected.
- **Estimate**: 12–14h.

### Sprint G — Global search + advanced filters + polish
- **Scope**: Command palette (Cmd-K) with global search across playlists/songs/artists/genres (uses trigram index); extend `SongFilters` with sourceType + duration range + artist; polish empty/error states; final accessibility pass; sprint plan + README updates.
- **Deliverables**: Cmd-K works keyboard-first; filters cover all PRD criteria; README + assumptions doc updated.
- **Done when**: keyboard a11y verified, search returns results in <100ms on a dataset of 1000 songs, all PRD checklist items demonstrable.
- **Estimate**: 8–10h.

**Total estimate: 62–76h Path A.** Add ~40h for Path B's auth + repository rewrite.

---

## 9. Risk register

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| 1 | **AI hallucinates non-existent songs**. User adds a "song" that isn't real. | High | Medium | Always show disclaimer in suggestion list. Default to *suggestion-only* UX — user must check boxes to add. Optionally cross-validate AI titles against Spotify search before showing. |
| 2 | **YouTube oEmbed lacks duration**. If we skip the Data API key we can't auto-fill duration. | Medium | Low | Detect missing duration in BFF response, FE prompts user to enter manually before confirm. Long-term: require `YOUTUBE_API_KEY`. |
| 3 | **Spotify Client Credentials can't read user-private data, only public catalog**. | Certain | Low | Scope is just track metadata from public URLs — no user library access needed. Out-of-scope user-private features stay out of scope. |
| 4 | **BFF API keys leak via misconfigured client** (e.g., key accidentally inlined in `import.meta.env.VITE_*`). | Medium | High | Hard rule: BFF never reads `VITE_*` vars; only un-prefixed server env. CI lint to fail build if `VITE_ANTHROPIC` / `VITE_SPOTIFY_SECRET` / `VITE_YOUTUBE` patterns appear in `src/`. |
| 5 | **Anthropic returns non-JSON despite system prompt**. | Low–Med | Medium | Strict JSON instruction + zod validation + 1 retry with stricter prompt + clear UPSTREAM_UNAVAILABLE fallback. Log raw response for debugging. |
| 6 | **Rate-limit single-server in-memory store fails under multi-instance deploy**. | Low (single-instance demo) | Medium (if scaled) | Document the limitation in README. Provide Redis swap as a one-config-line change via `rate-limit-redis`. |
| 7 | **Tailwind v4 dark-mode pattern differs from v3**. | Medium | Low | Use `@variant dark (&:where(.dark, .dark *))` per v4 docs, not `darkMode: 'class'` in JS config (which doesn't exist in v4). Validate early in Sprint A. |
| 8 | **Existing code uses Tailwind v4 + Tailwind v4 Vite plugin only — adding `tailwindcss-animate` could break v4 plugin pipeline**. | Low | Low | Confirmed: stick with Framer Motion + raw CSS keyframes. Don't add v3-era plugins. |

### Constraints surfaced from reading the existing code

- **React 18.3.1, not 19.** Stay on 18 to avoid `useEffectEvent`/`useFormState` rewrites. TanStack Query v5 supports React 18 — fine.
- **Tailwind v4 with `@theme` + `@tailwindcss/vite` plugin.** No `tailwind.config.js`. Dark mode must be via v4 `@variant` directive or class-based toggle in CSS, not v3-style JS config.
- **`tsconfig.app.json` is `"strict": true` with `noUnusedLocals`, `noUnusedParameters`.** All new code must respect; use `_` prefix or actually use params.
- **Path alias `@/*` is already configured** in both `vite.config.ts` and `tsconfig.app.json`. Use it.
- **`vite-env.d.ts` is needed for `import.meta.env` typing.** Adding new `VITE_*` vars requires updating that file.
- **Existing `playlistService` and `songService` are *already* a clean Repository-like layer.** Don't tear them up — wrap them in TanStack Query hooks. That's the senior-eng move.
- **Existing analytics is computed twice** — once server-side in `playlistService.getAnalytics`, once client-side in `PlaylistDetail.buildAnalytics`. Pick one in Sprint B (recommend client-side via TanStack Query selector, since it's already on the loaded songs).

---

## 10. Out of scope

Explicit non-goals for this iteration. Calling these out so they don't sneak in.

| Feature | Why out | When (PRD-style phasing) |
|---|---|---|
| **Audio playback** (HTML5 audio, MediaSession, queue) | Adds DRM, licensing, scrubber UX, background-audio rules. Massive scope. | Phase 2 |
| **Playlist sharing / public URLs / collaboration** | Requires share-token model, public-read RLS policies, social UX. | Phase 2 |
| **Real-time collab** (Supabase Realtime channels) | Conflict resolution + presence is a project on its own. | Phase 3 |
| **Mobile native** (React Native / Capacitor) | Web responsive covers the brief. | Phase 3 |
| **Apple Music import** | No public client-credentials equivalent; requires MusicKit JS with user sign-in. | Phase 3 |
| **SoundCloud / Bandcamp / Deezer ingestion** | One ingestion path proves the abstraction; the others are repetition. | Phase 4 |
| **Server-side full-text search via Postgres `tsvector`** | trigram indexes are sufficient up to ~10k songs. | Phase 4 |
| **Drag-to-reorder songs** | Already a known follow-up per current README; nice-to-have but not in PRD core. | Phase 2 |
| **Embedding-based recommendations** (pgvector, similarity) | Requires embedding pipeline + vector index. Heuristic + AI prompt covers the brief. | Phase 4 |
| **Multi-tenant / teams / RBAC** | Single-user surface stays. | Phase 4 |
| **Offline-first / PWA / service worker** | Nice but not signal-bearing for this case study. | Phase 4 |

---

## Appendix A — Quick approval checklist

Reviewer ticks one box per item; we proceed.

- [ ] §2 Architecture path: **A** / **B**
- [ ] §3.2 Auth strategy: **Keep Supabase** / Other
- [ ] §3.3 YouTube: **Data API v3** / oEmbed-only
- [ ] §3.4 Spotify: **Client Credentials** / oEmbed-only
- [ ] §3.5 AI provider: **Anthropic claude-haiku-4-5-20251001** / Other
- [ ] §3.6 Dark mode: **Tri-state (system/light/dark)** / Other
- [ ] §3.7 TanStack Query: **Adopt in Sprint B** / Defer
- [ ] §3.8 Animation: **Framer Motion + CSS** / Other
- [ ] §3.9 Cmd-K palette: **Yes** / No
- [ ] §3.10 Recommendations: **Heuristic + AI button** / Other

Once these are confirmed, Sprint A begins and the first code change is opened as a PR.
