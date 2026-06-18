import { z } from 'zod';

export const SourceType = z.enum(['manual', 'youtube', 'spotify', 'ai']);
export type SourceTypeValue = z.infer<typeof SourceType>;

export const CreateSongSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  artist: z.string().trim().min(1, 'Artist is required').max(200),
  genre: z
    .string()
    .trim()
    .max(50)
    .optional()
    .or(z.literal('').transform(() => undefined)),
  duration: z.number().int().min(1).max(86400),
  sourceType: SourceType.default('manual'),
  sourceUrl: z.string().url().max(2000).optional().or(z.literal('').transform(() => undefined)),
  thumbnailUrl: z.string().url().max(2000).optional().or(z.literal('').transform(() => undefined)),
  album: z.string().trim().max(200).optional().or(z.literal('').transform(() => undefined)),
  externalId: z.string().trim().max(100).optional().or(z.literal('').transform(() => undefined)),
});

export const UpdateSongSchema = CreateSongSchema.partial();

export const BulkCreateSongsSchema = z.object({
  songs: z.array(CreateSongSchema).min(1).max(50),
});

export const SongIdParamSchema = z.object({
  id: z.string().uuid('Invalid song id'),
});

export const PlaylistIdParamSchema = z.object({
  playlistId: z.string().uuid('Invalid playlist id'),
});

export type CreateSongDto = z.infer<typeof CreateSongSchema>;
export type UpdateSongDto = z.infer<typeof UpdateSongSchema>;
export type BulkCreateSongsDto = z.infer<typeof BulkCreateSongsSchema>;

export interface SongResponse {
  id: string;
  playlistId: string;
  title: string;
  artist: string;
  genre: string | null;
  duration: number;
  position: number;
  sourceType: SourceTypeValue;
  sourceUrl: string | null;
  thumbnailUrl: string | null;
  album: string | null;
  externalId: string | null;
  createdAt: string;
  updatedAt: string;
}
