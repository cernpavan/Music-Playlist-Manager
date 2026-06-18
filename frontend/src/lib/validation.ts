import { z } from 'zod';

export const playlistSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(100, 'Name must be 100 characters or less'),
  description: z
    .string()
    .trim()
    .max(500, 'Description must be 500 characters or less')
    .optional()
    .or(z.literal('').transform(() => undefined)),
});

export const songSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(200, 'Title must be 200 characters or less'),
  artist: z
    .string()
    .trim()
    .min(1, 'Artist is required')
    .max(200, 'Artist must be 200 characters or less'),
  genre: z
    .string()
    .trim()
    .max(50, 'Genre must be 50 characters or less')
    .optional()
    .or(z.literal('').transform(() => undefined)),
  duration: z
    .number({ message: 'Duration is required' })
    .int('Duration must be a whole number of seconds')
    .min(1, 'Duration must be at least 1 second')
    .max(86400, 'Duration must be 24 hours or less'),
});

export const authSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(72, 'Password must be 72 characters or less'),
});

export type PlaylistInput = z.infer<typeof playlistSchema>;
export type SongInput = z.infer<typeof songSchema>;
export type AuthInput = z.infer<typeof authSchema>;
