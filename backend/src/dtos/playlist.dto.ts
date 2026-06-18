import { z } from 'zod';

export const CreatePlaylistSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  description: z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal('').transform(() => undefined)),
});

export const UpdatePlaylistSchema = CreatePlaylistSchema.partial();

export const PlaylistIdParamSchema = z.object({
  id: z.string().uuid('Invalid playlist id'),
});

export type CreatePlaylistDto = z.infer<typeof CreatePlaylistSchema>;
export type UpdatePlaylistDto = z.infer<typeof UpdatePlaylistSchema>;

export interface PlaylistResponse {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlaylistWithStatsResponse extends PlaylistResponse {
  songCount: number;
  totalDuration: number;
}
