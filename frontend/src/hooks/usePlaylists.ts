import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { playlistService } from '../services/playlistService';
import { queryKeys } from '../lib/queryClient';
import type { NewPlaylist, UpdatePlaylist } from '../types';

export function usePlaylistsQuery() {
  return useQuery({
    queryKey: queryKeys.playlists,
    queryFn: () => playlistService.list(),
  });
}

export function usePlaylistQuery(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.playlist(id ?? ''),
    queryFn: () => playlistService.get(id as string),
    enabled: Boolean(id),
  });
}

export function usePlaylistAnalyticsQuery(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.analytics(id ?? ''),
    queryFn: () => playlistService.getAnalytics(id as string),
    enabled: Boolean(id),
  });
}

export function useCreatePlaylistMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: NewPlaylist) => playlistService.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.playlists });
      toast.success('Playlist created');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Create failed'),
  });
}

export function useUpdatePlaylistMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdatePlaylist) => playlistService.update(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.playlists });
      qc.invalidateQueries({ queryKey: queryKeys.playlist(id) });
      toast.success('Playlist updated');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Update failed'),
  });
}

export function useDeletePlaylistMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => playlistService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.playlists });
      toast.success('Playlist deleted');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Delete failed'),
  });
}
