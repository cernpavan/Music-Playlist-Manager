-- =====================================================
-- Smart Music Playlist Manager - Database Schema
-- Run this in Supabase SQL Editor
-- =====================================================

-- Playlists table (owned by users)
create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  description text check (char_length(description) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists playlists_user_id_idx on public.playlists(user_id);
create index if not exists playlists_created_at_idx on public.playlists(created_at desc);

-- Songs table (each song belongs to one playlist)
create table if not exists public.songs (
  id uuid primary key default gen_random_uuid(),
  playlist_id uuid not null references public.playlists(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  artist text not null check (char_length(artist) between 1 and 200),
  genre text check (char_length(genre) <= 50),
  duration integer not null check (duration > 0 and duration <= 86400),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists songs_playlist_id_idx on public.songs(playlist_id);
create index if not exists songs_artist_idx on public.songs(artist);
create index if not exists songs_genre_idx on public.songs(genre);

-- Auto-update updated_at on row update
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists playlists_set_updated_at on public.playlists;
create trigger playlists_set_updated_at
  before update on public.playlists
  for each row execute function public.set_updated_at();

drop trigger if exists songs_set_updated_at on public.songs;
create trigger songs_set_updated_at
  before update on public.songs
  for each row execute function public.set_updated_at();

-- =====================================================
-- Row Level Security: each user only sees their data
-- =====================================================

alter table public.playlists enable row level security;
alter table public.songs enable row level security;

-- Playlists: owner-only access
drop policy if exists "playlists_owner_select" on public.playlists;
create policy "playlists_owner_select" on public.playlists
  for select using (auth.uid() = user_id);

drop policy if exists "playlists_owner_insert" on public.playlists;
create policy "playlists_owner_insert" on public.playlists
  for insert with check (auth.uid() = user_id);

drop policy if exists "playlists_owner_update" on public.playlists;
create policy "playlists_owner_update" on public.playlists
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "playlists_owner_delete" on public.playlists;
create policy "playlists_owner_delete" on public.playlists
  for delete using (auth.uid() = user_id);

-- Songs: access via parent playlist ownership
drop policy if exists "songs_owner_select" on public.songs;
create policy "songs_owner_select" on public.songs
  for select using (
    exists (select 1 from public.playlists p where p.id = songs.playlist_id and p.user_id = auth.uid())
  );

drop policy if exists "songs_owner_insert" on public.songs;
create policy "songs_owner_insert" on public.songs
  for insert with check (
    exists (select 1 from public.playlists p where p.id = songs.playlist_id and p.user_id = auth.uid())
  );

drop policy if exists "songs_owner_update" on public.songs;
create policy "songs_owner_update" on public.songs
  for update using (
    exists (select 1 from public.playlists p where p.id = songs.playlist_id and p.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.playlists p where p.id = songs.playlist_id and p.user_id = auth.uid())
  );

drop policy if exists "songs_owner_delete" on public.songs;
create policy "songs_owner_delete" on public.songs
  for delete using (
    exists (select 1 from public.playlists p where p.id = songs.playlist_id and p.user_id = auth.uid())
  );
