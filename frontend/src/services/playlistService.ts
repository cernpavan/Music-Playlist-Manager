import { api } from '../lib/api';
import type {
  NewPlaylist,
  Playlist,
  PlaylistAnalytics,
  PlaylistWithStats,
  UpdatePlaylist,
} from '../types';

export const playlistService = {
  list: () => api.get<PlaylistWithStats[]>('/playlists'),
  get: (id: string) => api.get<Playlist>(`/playlists/${id}`),
  create: (input: NewPlaylist) => api.post<Playlist>('/playlists', input),
  update: (id: string, input: UpdatePlaylist) =>
    api.put<Playlist>(`/playlists/${id}`, input),
  remove: (id: string) => api.delete(`/playlists/${id}`),
  getAnalytics: (id: string) => api.get<PlaylistAnalytics>(`/playlists/${id}/analytics`),
};
