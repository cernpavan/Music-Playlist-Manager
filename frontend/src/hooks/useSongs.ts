import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { songService } from '../services/songService';
import { queryKeys } from '../lib/queryClient';
import type { NewSong, UpdateSong } from '../types';

export function useSongsQuery(playlistId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.songs(playlistId ?? ''),
    queryFn: () => songService.listByPlaylist(playlistId as string),
    enabled: Boolean(playlistId),
  });
}

function invalidatePlaylistRelated(qc: ReturnType<typeof useQueryClient>, playlistId: string) {
  qc.invalidateQueries({ queryKey: queryKeys.songs(playlistId) });
  qc.invalidateQueries({ queryKey: queryKeys.playlists });
  qc.invalidateQueries({ queryKey: queryKeys.analytics(playlistId) });
}

export function useCreateSongMutation(playlistId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: NewSong) => songService.create(playlistId, input),
    onSuccess: () => {
      invalidatePlaylistRelated(qc, playlistId);
      toast.success('Song added');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Add failed'),
  });
}

export function useCreateSongsBatchMutation(playlistId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (songs: NewSong[]) => songService.createBatch(playlistId, songs),
    onSuccess: (created) => {
      invalidatePlaylistRelated(qc, playlistId);
      toast.success(`${created.length} song${created.length === 1 ? '' : 's'} added`);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Batch add failed'),
  });
}

export function useUpdateSongMutation(playlistId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateSong }) =>
      songService.update(id, input),
    onSuccess: () => {
      invalidatePlaylistRelated(qc, playlistId);
      toast.success('Song updated');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Update failed'),
  });
}

export function useDeleteSongMutation(playlistId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => songService.remove(id),
    onSuccess: () => {
      invalidatePlaylistRelated(qc, playlistId);
      toast.success('Song removed');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Remove failed'),
  });
}
