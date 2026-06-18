import { api } from '../lib/api';
import type { SourceType } from '../types';

export interface ImportedSong {
  title: string;
  artist: string;
  album: string | null;
  duration: number | null;
  thumbnailUrl: string | null;
  externalId: string;
  sourceUrl: string;
  sourceType: Extract<SourceType, 'youtube' | 'spotify'>;
}

export const importService = {
  youtube: (url: string) => api.post<ImportedSong>('/import/youtube', { url }),
  spotify: (url: string) => api.post<ImportedSong>('/import/spotify', { url }),
};
