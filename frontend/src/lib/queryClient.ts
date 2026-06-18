import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './api';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error instanceof ApiError) {
          if (error.status === 401 || error.status === 403 || error.status === 404) {
            return false;
          }
        }
        return failureCount < 2;
      },
    },
    mutations: {
      retry: false,
    },
  },
});

export const queryKeys = {
  playlists: ['playlists'] as const,
  playlist: (id: string) => ['playlists', id] as const,
  songs: (playlistId: string) => ['playlists', playlistId, 'songs'] as const,
  analytics: (playlistId: string) => ['playlists', playlistId, 'analytics'] as const,
  features: ['features'] as const,
};
