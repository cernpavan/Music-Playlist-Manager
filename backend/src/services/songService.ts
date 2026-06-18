import { PlaylistRepository } from '../repositories/playlistRepository.js';
import { SongRepository, type SongRow } from '../repositories/songRepository.js';
import type {
  CreateSongDto,
  UpdateSongDto,
  SongResponse,
} from '../dtos/song.dto.js';
import { AppError } from '../utils/AppError.js';

function toResponse(row: SongRow): SongResponse {
  return {
    id: row.id,
    playlistId: row.playlist_id,
    title: row.title,
    artist: row.artist,
    genre: row.genre,
    duration: row.duration,
    position: row.position,
    sourceType: row.source_type,
    sourceUrl: row.source_url,
    thumbnailUrl: row.thumbnail_url,
    album: row.album,
    externalId: row.external_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SongService {
  constructor(
    private readonly songs: SongRepository,
    private readonly playlists: PlaylistRepository,
  ) {}

  private async assertPlaylistOwned(playlistId: string, userId: string) {
    const playlist = await this.playlists.findById(playlistId, userId);
    if (!playlist) throw AppError.notFound('Playlist not found');
  }

  private async assertSongInOwnedPlaylist(songId: string, userId: string): Promise<SongRow> {
    const song = await this.songs.findById(songId);
    if (!song) throw AppError.notFound('Song not found');
    const playlist = await this.playlists.findById(song.playlist_id, userId);
    if (!playlist) throw AppError.forbidden('You do not own the parent playlist');
    return song;
  }

  async listByPlaylist(playlistId: string, userId: string): Promise<SongResponse[]> {
    await this.assertPlaylistOwned(playlistId, userId);
    const rows = await this.songs.findByPlaylist(playlistId);
    return rows.map(toResponse);
  }

  async create(
    playlistId: string,
    input: CreateSongDto,
    userId: string,
  ): Promise<SongResponse> {
    await this.assertPlaylistOwned(playlistId, userId);
    const maxPos = await this.songs.getMaxPosition(playlistId);
    const row = await this.songs.create(
      {
        playlistId,
        title: input.title,
        artist: input.artist,
        genre: input.genre ?? null,
        duration: input.duration,
        sourceType: input.sourceType,
        sourceUrl: input.sourceUrl ?? null,
        thumbnailUrl: input.thumbnailUrl ?? null,
        album: input.album ?? null,
        externalId: input.externalId ?? null,
      },
      maxPos + 1,
    );
    return toResponse(row);
  }

  async createBatch(
    playlistId: string,
    inputs: CreateSongDto[],
    userId: string,
  ): Promise<SongResponse[]> {
    await this.assertPlaylistOwned(playlistId, userId);
    if (inputs.length === 0) return [];
    const startPos = (await this.songs.getMaxPosition(playlistId)) + 1;
    const rows = await this.songs.createBatch(
      inputs.map((input, idx) => ({
        playlistId,
        title: input.title,
        artist: input.artist,
        genre: input.genre ?? null,
        duration: input.duration,
        sourceType: input.sourceType,
        sourceUrl: input.sourceUrl ?? null,
        thumbnailUrl: input.thumbnailUrl ?? null,
        album: input.album ?? null,
        externalId: input.externalId ?? null,
        position: startPos + idx,
      })),
    );
    return rows.map(toResponse);
  }

  async update(songId: string, input: UpdateSongDto, userId: string): Promise<SongResponse> {
    await this.assertSongInOwnedPlaylist(songId, userId);
    const row = await this.songs.update(songId, {
      title: input.title,
      artist: input.artist,
      genre: input.genre === undefined ? undefined : (input.genre ?? null),
      duration: input.duration,
      sourceType: input.sourceType,
      sourceUrl: input.sourceUrl === undefined ? undefined : (input.sourceUrl ?? null),
      thumbnailUrl:
        input.thumbnailUrl === undefined ? undefined : (input.thumbnailUrl ?? null),
      album: input.album === undefined ? undefined : (input.album ?? null),
      externalId: input.externalId === undefined ? undefined : (input.externalId ?? null),
    });
    if (!row) throw AppError.notFound('Song not found');
    return toResponse(row);
  }

  async delete(songId: string, userId: string): Promise<void> {
    await this.assertSongInOwnedPlaylist(songId, userId);
    const deleted = await this.songs.delete(songId);
    if (!deleted) throw AppError.notFound('Song not found');
  }
}
