import { PlaylistRepository, type PlaylistRow } from '../repositories/playlistRepository.js';
import { SongRepository } from '../repositories/songRepository.js';
import type {
  CreatePlaylistDto,
  UpdatePlaylistDto,
  PlaylistResponse,
  PlaylistWithStatsResponse,
} from '../dtos/playlist.dto.js';
import { AppError } from '../utils/AppError.js';

function toResponse(row: PlaylistRow): PlaylistResponse {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class PlaylistService {
  constructor(
    private readonly playlists: PlaylistRepository,
    private readonly songs: SongRepository,
  ) {}

  async listForUser(userId: string): Promise<PlaylistWithStatsResponse[]> {
    const rows = await this.playlists.findAllByUser(userId);
    return rows.map((row) => {
      const songCount = row.songs?.length ?? 0;
      const totalDuration = (row.songs ?? []).reduce(
        (sum, s) => sum + (s.duration ?? 0),
        0,
      );
      return {
        ...toResponse(row),
        songCount,
        totalDuration,
      };
    });
  }

  async getById(id: string, userId: string): Promise<PlaylistResponse> {
    const row = await this.playlists.findById(id, userId);
    if (!row) throw AppError.notFound('Playlist not found');
    return toResponse(row);
  }

  async create(input: CreatePlaylistDto, userId: string): Promise<PlaylistResponse> {
    const row = await this.playlists.create({
      userId,
      name: input.name,
      description: input.description ?? null,
    });
    return toResponse(row);
  }

  async update(
    id: string,
    input: UpdatePlaylistDto,
    userId: string,
  ): Promise<PlaylistResponse> {
    const row = await this.playlists.update(id, userId, {
      name: input.name,
      description: input.description === undefined ? undefined : (input.description ?? null),
    });
    if (!row) throw AppError.notFound('Playlist not found');
    return toResponse(row);
  }

  async delete(id: string, userId: string): Promise<void> {
    const deleted = await this.playlists.delete(id, userId);
    if (!deleted) throw AppError.notFound('Playlist not found');
  }

  async getAnalytics(id: string, userId: string) {
    await this.getById(id, userId);
    const songs = await this.songs.findByPlaylist(id);

    const songCount = songs.length;
    const totalDuration = songs.reduce((sum, s) => sum + s.duration, 0);
    const averageDuration = songCount > 0 ? Math.round(totalDuration / songCount) : 0;

    const artistCounts = new Map<string, number>();
    const genreCounts = new Map<string, number>();
    const sourceCounts: Record<string, number> = {
      manual: 0,
      youtube: 0,
      spotify: 0,
      ai: 0,
    };
    for (const s of songs) {
      const a = (s.artist ?? '').trim();
      if (a) artistCounts.set(a, (artistCounts.get(a) ?? 0) + 1);
      const g = (s.genre ?? '').trim();
      if (g) genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
      sourceCounts[s.source_type] = (sourceCounts[s.source_type] ?? 0) + 1;
    }

    let topArtist: string | null = null;
    let topCount = 0;
    for (const [artist, count] of artistCounts) {
      if (count > topCount) {
        topCount = count;
        topArtist = artist;
      }
    }

    const genreDistribution = Array.from(genreCounts.entries())
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count);

    const recentlyAdded = [...songs]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 5)
      .map((s) => ({
        id: s.id,
        title: s.title,
        artist: s.artist,
        createdAt: s.created_at,
      }));

    return {
      songCount,
      totalDuration,
      averageDuration,
      topArtist,
      genreDistribution,
      sourceDistribution: sourceCounts,
      recentlyAdded,
    };
  }
}
