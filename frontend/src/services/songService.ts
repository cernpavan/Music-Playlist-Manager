import { api } from '../lib/api';
import type { NewSong, Song, UpdateSong } from '../types';

export const songService = {
  listByPlaylist: (playlistId: string) =>
    api.get<Song[]>(`/playlists/${playlistId}/songs`),
  create: (playlistId: string, input: NewSong) =>
    api.post<Song>(`/playlists/${playlistId}/songs`, input),
  createBatch: (playlistId: string, songs: NewSong[]) =>
    api.post<Song[]>(`/playlists/${playlistId}/songs/batch`, { songs }),
  update: (id: string, input: UpdateSong) => api.put<Song>(`/songs/${id}`, input),
  remove: (id: string) => api.delete(`/songs/${id}`),
};
