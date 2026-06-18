# Assumptions

Decisions made during the build of the Smart Music Collection & Discovery Platform. Each one was either a tradeoff or a constraint imposed by time / scope; this document is the record so reviewers can disagree explicitly.

---

## Architecture

1. **Path C (hybrid)** was chosen over Path A (Supabase-direct) and Path B (Express + SQLite). Rationale: the brief asked for a real backend with clean architecture layers; using SQLite would have meant rebuilding managed Postgres + Auth + RLS from scratch. The chosen path keeps Supabase Postgres + Auth while moving all data access behind an Express BFF that owns Controllers / Services / Repositories / DTOs.

2. **Frontend has zero data SQL knowledge.** The only Supabase code on the frontend is the auth SDK (`signIn`, `signUp`, `getSession`). All reads/writes go through `/api/*`.

3. **Backend JWT verification uses `supabase.auth.getUser(token)` over the network** rather than verifying the signature locally with the JWT secret. Tradeoff: one network call per authenticated request, but no JWT secret needs to be configured. Could be swapped for local verification later by adding `SUPABASE_JWT_SECRET` and using `jose` or `jsonwebtoken`.

4. **Per-request dependency injection.** The backend constructs a fresh repository / service / controller chain per request because the Supabase client depends on the user's JWT (when no service-role key is set). Implemented via an `attachContainer` middleware that writes to `res.locals`. Slight per-request overhead in exchange for clean DI semantics.

5. **Service-role key is optional.** Without it, the backend uses the anon key + the user's JWT — RLS is still enforced. With it, the backend bypasses RLS for admin operations. Either way works; the service-role mode is faster and cleaner.

---

## Data Model

6. **Songs belong to a single playlist** (1-to-many), not a global library with a many-to-many junction. Matches the nested API design (`POST /playlists/:id/songs`) and keeps the schema simpler. A junction table can be added later if shared catalogs become a requirement.

7. **Duration is stored as integer seconds.** Frontend accepts `M:SS` / `H:MM:SS` / raw seconds input formats and converts both ways.

8. **`source_type` is an enum** (`manual` | `youtube` | `spotify` | `ai`) enforced by a Postgres `CHECK` constraint. Backed by an index for fast filtering.

9. **`external_id` is opaque** — for YouTube it's the video id, for Spotify it's the track id, for AI/manual it's `null`. No uniqueness constraint across sources because the same external id could appear in different playlists.

10. **`position` is set server-side** as `max(position) + 1` at insert time. Drag-to-reorder UI is out of scope; the column is wired up for future use.

---

## Auth

11. **Email + password auth only.** Magic links, OAuth, SSO are out of scope.

12. **Email confirmation** is controlled by the Supabase project setting, not by the app. If enabled, users must confirm before logging in. Documented in README.

13. **No user profiles table.** The Supabase `auth.users` table is sufficient — the only identifier we need is `auth.uid()`.

14. **No role-based access.** All authenticated users have the same permissions over their own data.

---

## External integrations

15. **YouTube — oEmbed is the default,** Data API v3 is opt-in via `YOUTUBE_API_KEY`. Tradeoff: oEmbed returns no duration field, so the UI prompts the user to enter it. Data API returns ISO-8601 duration parsed into seconds.

16. **Spotify import is hidden from the UI** by request. The backend endpoint and service are kept in place for future re-enablement (just re-add the Spotify tab in `ImportSongModal.tsx`); they are not invoked from anywhere today. `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` env vars remain documented but optional.

17. **No AI features.** Removed by request — the platform focuses on user-driven ingestion. The `'ai'` `source_type` remains valid in the DB enum for backward compatibility with any seed data; it just has no UI affordance.

---

## UI

21. **Dark mode is class-based** (`html.dark`) with three modes: `light`, `dark`, `system`. Persisted in `localStorage`. Honors `prefers-color-scheme` when in `system` mode.

22. **Framer Motion handles list animations** (Dashboard playlist stagger, PlaylistDetail song list, modal transitions). CSS transitions handle hover micro-interactions.

23. **Skeleton loaders replace spinners** on every async surface. Match the shape of the eventual content to avoid layout shift.

24. **No drag-to-reorder, no Cmd-K command palette, no audio playback** — explicit cuts to ship the core experience.

25. **No undo/redo or soft delete.** Deletes are immediate but require a confirmation dialog.

26. **Search and filters operate client-side** on the already-loaded song list. This is fast for playlists up to a few hundred songs; the backend also supports filters as query params (in `songRepository`) if server-side filtering becomes needed at scale.

---

## Validation & limits

27. **Playlist name** 1–100 chars; **description** 0–500 chars.
28. **Song title / artist** 1–200 chars; **genre** 0–50 chars; **album** 0–200 chars; **duration** 1–86400 seconds (24h hard cap).
29. **URLs** capped at 2000 chars.
30. **Bulk song add** capped at 50 per request.

---

## Operational

32. **Rate limit:** 240 req/min per IP on `/api/*`. Generous for a single-user demo, tight enough to fail a noisy bot.
33. **CORS** allows the configured `CORS_ORIGIN` only (defaults to `http://localhost:5173`). Comma-separated list supported.
34. **Logging:** pino (pretty in dev, JSON in prod). HTTP requests logged at info; health endpoint excluded from logs to keep them quiet.
35. **No metrics endpoint, no tracing, no APM.** Out of scope today; pino's structured logs are enough.

---

## What we explicitly chose NOT to do (referenced for clarity)

- Playlist sharing or collaborative editing
- Spotify playback embed or audio scrubbing
- Apple Music integration
- Recommendation engine beyond simple AI calls
- Mobile native apps
- A proper migrations runner (raw SQL files in `supabase/migrations/` are sufficient)
- Tests (manual smoke-tested; automated tests deliberately deferred — would add unit tests on services and an integration test or two on the API if continuing)
