import type { SupabaseClient } from '@supabase/supabase-js';
import type { SourceTypeValue } from '../dtos/song.dto.js';

export interface SongRow {
  id: string;
  playlist_id: string;
  title: string;
  artist: string;
  genre: string | null;
  duration: number;
  position: number;
  source_type: SourceTypeValue;
  source_url: string | null;
  thumbnail_url: string | null;
  album: string | null;
  external_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface SongCreateInput {
  playlistId: string;
  title: string;
  artist: string;
  genre?: string | null;
  duration: number;
  sourceType: SourceTypeValue;
  sourceUrl?: string | null;
  thumbnailUrl?: string | null;
  album?: string | null;
  externalId?: string | null;
}

export class SongRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findByPlaylist(playlistId: string): Promise<SongRow[]> {
    const { data, error } = await this.db
      .from('songs')
      .select('*')
      .eq('playlist_id', playlistId)
      .order('position', { ascending: true })
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []) as SongRow[];
  }

  async findById(id: string): Promise<SongRow | null> {
    const { data, error } = await this.db
      .from('songs')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  async getMaxPosition(playlistId: string): Promise<number> {
    const { data, error } = await this.db
      .from('songs')
      .select('position')
      .eq('playlist_id', playlistId)
      .order('position', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data?.position ?? -1;
  }

  async create(input: SongCreateInput, position: number): Promise<SongRow> {
    const { data, error } = await this.db
      .from('songs')
      .insert({
        playlist_id: input.playlistId,
        title: input.title,
        artist: input.artist,
        genre: input.genre ?? null,
        duration: input.duration,
        position,
        source_type: input.sourceType,
        source_url: input.sourceUrl ?? null,
        thumbnail_url: input.thumbnailUrl ?? null,
        album: input.album ?? null,
        external_id: input.externalId ?? null,
      })
      .select()
      .single();
    if (error) throw error;
    return data as SongRow;
  }

  async createBatch(inputs: Array<SongCreateInput & { position: number }>): Promise<SongRow[]> {
    if (inputs.length === 0) return [];
    const payload = inputs.map((i) => ({
      playlist_id: i.playlistId,
      title: i.title,
      artist: i.artist,
      genre: i.genre ?? null,
      duration: i.duration,
      position: i.position,
      source_type: i.sourceType,
      source_url: i.sourceUrl ?? null,
      thumbnail_url: i.thumbnailUrl ?? null,
      album: i.album ?? null,
      external_id: i.externalId ?? null,
    }));
    const { data, error } = await this.db.from('songs').insert(payload).select();
    if (error) throw error;
    return (data ?? []) as SongRow[];
  }

  async update(
    id: string,
    patch: Partial<{
      title: string;
      artist: string;
      genre: string | null;
      duration: number;
      sourceType: SourceTypeValue;
      sourceUrl: string | null;
      thumbnailUrl: string | null;
      album: string | null;
      externalId: string | null;
    }>,
  ): Promise<SongRow | null> {
    const payload: Record<string, unknown> = {};
    if (patch.title !== undefined) payload.title = patch.title;
    if (patch.artist !== undefined) payload.artist = patch.artist;
    if (patch.genre !== undefined) payload.genre = patch.genre;
    if (patch.duration !== undefined) payload.duration = patch.duration;
    if (patch.sourceType !== undefined) payload.source_type = patch.sourceType;
    if (patch.sourceUrl !== undefined) payload.source_url = patch.sourceUrl;
    if (patch.thumbnailUrl !== undefined) payload.thumbnail_url = patch.thumbnailUrl;
    if (patch.album !== undefined) payload.album = patch.album;
    if (patch.externalId !== undefined) payload.external_id = patch.externalId;
    if (Object.keys(payload).length === 0) return this.findById(id);

    const { data, error } = await this.db
      .from('songs')
      .update(payload)
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data as SongRow | null;
  }

  async delete(id: string): Promise<boolean> {
    const { error, count } = await this.db
      .from('songs')
      .delete({ count: 'exact' })
      .eq('id', id);
    if (error) throw error;
    return (count ?? 0) > 0;
  }
}
