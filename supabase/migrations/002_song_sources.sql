-- =====================================================
-- Migration 002 — add source typing to songs
-- Run this AFTER 001 (schema.sql) in Supabase SQL Editor
-- Idempotent: safe to re-run.
-- =====================================================

-- Add source_type with safe default
alter table public.songs
  add column if not exists source_type text not null default 'manual'
  check (source_type in ('manual', 'youtube', 'spotify', 'ai'));

alter table public.songs
  add column if not exists source_url text
  check (source_url is null or char_length(source_url) <= 2000);

alter table public.songs
  add column if not exists thumbnail_url text
  check (thumbnail_url is null or char_length(thumbnail_url) <= 2000);

alter table public.songs
  add column if not exists album text
  check (album is null or char_length(album) <= 200);

alter table public.songs
  add column if not exists external_id text
  check (external_id is null or char_length(external_id) <= 100);

create index if not exists songs_source_type_idx on public.songs(source_type);
create index if not exists songs_external_id_idx on public.songs(external_id)
  where external_id is not null;
