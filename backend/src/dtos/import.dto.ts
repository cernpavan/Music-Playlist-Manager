import { z } from 'zod';

export const ImportUrlSchema = z.object({
  url: z.string().url().max(2000),
});
export type ImportUrlDto = z.infer<typeof ImportUrlSchema>;

export interface ImportedSong {
  title: string;
  artist: string;
  album: string | null;
  duration: number | null;
  thumbnailUrl: string | null;
  externalId: string;
  sourceUrl: string;
  sourceType: 'youtube' | 'spotify';
}
