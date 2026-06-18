export type SourceType = 'manual' | 'youtube' | 'spotify' | 'ai';

export interface Playlist {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlaylistWithStats extends Playlist {
  songCount: number;
  totalDuration: number;
}

export interface Song {
  id: string;
  playlistId: string;
  title: string;
  artist: string;
  genre: string | null;
  duration: number;
  position: number;
  sourceType: SourceType;
  sourceUrl: string | null;
  thumbnailUrl: string | null;
  album: string | null;
  externalId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlaylistAnalytics {
  songCount: number;
  totalDuration: number;
  averageDuration: number;
  topArtist: string | null;
  genreDistribution: Array<{ genre: string; count: number }>;
  sourceDistribution: Record<SourceType, number>;
  recentlyAdded: Array<{ id: string; title: string; artist: string; createdAt: string }>;
}

export interface SongFilters {
  search?: string;
  genre?: string;
  artist?: string;
  sourceType?: SourceType;
  minDuration?: number;
  maxDuration?: number;
}

export interface NewPlaylist {
  name: string;
  description?: string | null;
}
export type UpdatePlaylist = Partial<NewPlaylist>;

export interface NewSong {
  title: string;
  artist: string;
  genre?: string | null;
  duration: number;
  sourceType?: SourceType;
  sourceUrl?: string | null;
  thumbnailUrl?: string | null;
  album?: string | null;
  externalId?: string | null;
}
export type UpdateSong = Partial<NewSong>;

export interface FeatureFlags {
  spotify: boolean;
  youtubeApi: boolean;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}
export interface ApiFailure {
  success: false;
  error: { code: string; message: string; details?: unknown };
}
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;
