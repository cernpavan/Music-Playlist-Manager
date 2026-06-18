import type { SupabaseClient } from '@supabase/supabase-js';

export interface PlaylistRow {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface PlaylistRowWithSongs extends PlaylistRow {
  songs: { duration: number }[];
}

export class PlaylistRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findAllByUser(userId: string): Promise<PlaylistRowWithSongs[]> {
    const { data, error } = await this.db
      .from('playlists')
      .select('*, songs(duration)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as PlaylistRowWithSongs[];
  }

  async findById(id: string, userId: string): Promise<PlaylistRow | null> {
    const { data, error } = await this.db
      .from('playlists')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  async create(input: {
    userId: string;
    name: string;
    description: string | null;
  }): Promise<PlaylistRow> {
    const { data, error } = await this.db
      .from('playlists')
      .insert({
        user_id: input.userId,
        name: input.name,
        description: input.description,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async update(
    id: string,
    userId: string,
    patch: Partial<{ name: string; description: string | null }>,
  ): Promise<PlaylistRow | null> {
    const payload: Record<string, unknown> = {};
    if (patch.name !== undefined) payload.name = patch.name;
    if (patch.description !== undefined) payload.description = patch.description;
    if (Object.keys(payload).length === 0) return this.findById(id, userId);

    const { data, error } = await this.db
      .from('playlists')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const { error, count } = await this.db
      .from('playlists')
      .delete({ count: 'exact' })
      .eq('id', id)
      .eq('user_id', userId);
    if (error) throw error;
    return (count ?? 0) > 0;
  }
}
