import { Router, type Request, type Response, type NextFunction } from 'express';
import { PlaylistController } from '../controllers/playlistController.js';
import { SongController } from '../controllers/songController.js';
import { ImportController } from '../controllers/importController.js';
import { PlaylistService } from '../services/playlistService.js';
import { SongService } from '../services/songService.js';
import { PlaylistRepository } from '../repositories/playlistRepository.js';
import { SongRepository } from '../repositories/songRepository.js';
import { getDbClient } from '../lib/supabase.js';
import { features } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  CreatePlaylistSchema,
  UpdatePlaylistSchema,
  PlaylistIdParamSchema,
} from '../dtos/playlist.dto.js';
import {
  CreateSongSchema,
  UpdateSongSchema,
  BulkCreateSongsSchema,
  SongIdParamSchema,
  PlaylistIdParamSchema as SongPlaylistParamSchema,
} from '../dtos/song.dto.js';
import { ImportUrlSchema } from '../dtos/import.dto.js';

interface RequestContainer {
  playlistController: PlaylistController;
  songController: SongController;
}

declare module 'express-serve-static-core' {
  interface Locals {
    container?: RequestContainer;
  }
}

function makeContainer(jwt: string): RequestContainer {
  const db = getDbClient(jwt);
  const playlistRepo = new PlaylistRepository(db);
  const songRepo = new SongRepository(db);
  const playlistService = new PlaylistService(playlistRepo, songRepo);
  const songService = new SongService(songRepo, playlistRepo);
  return {
    playlistController: new PlaylistController(playlistService),
    songController: new SongController(songService),
  };
}

function attachContainer(req: Request, res: Response, next: NextFunction) {
  if (!req.user) return next(new Error('attachContainer requires requireAuth before it'));
  res.locals.container = makeContainer(req.user.jwt);
  next();
}

const useContainer = [requireAuth, attachContainer];

const playlistHandler =
  (fn: (c: PlaylistController) => (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) =>
    Promise.resolve(fn(res.locals.container!.playlistController)(req, res)).catch(next);

const songHandler =
  (fn: (c: SongController) => (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) =>
    Promise.resolve(fn(res.locals.container!.songController)(req, res)).catch(next);

export function buildRouter(): Router {
  const router = Router();

  // Public health + feature discovery
  router.get('/health', (_req, res) => {
    res.json({ success: true, status: 'ok', uptime: process.uptime() });
  });

  router.get('/features', (_req, res) => {
    res.json({
      success: true,
      data: {
        spotify: features.spotify,
        youtubeApi: features.youtubeApi,
      },
    });
  });

  // --- Playlists ---
  router.get('/playlists', ...useContainer, playlistHandler((c) => c.list));

  router.post(
    '/playlists',
    ...useContainer,
    validate(CreatePlaylistSchema, 'body'),
    playlistHandler((c) => c.create),
  );

  router.get(
    '/playlists/:id',
    ...useContainer,
    validate(PlaylistIdParamSchema, 'params'),
    playlistHandler((c) => c.get),
  );

  router.put(
    '/playlists/:id',
    ...useContainer,
    validate(PlaylistIdParamSchema, 'params'),
    validate(UpdatePlaylistSchema, 'body'),
    playlistHandler((c) => c.update),
  );

  router.delete(
    '/playlists/:id',
    ...useContainer,
    validate(PlaylistIdParamSchema, 'params'),
    playlistHandler((c) => c.remove),
  );

  router.get(
    '/playlists/:id/analytics',
    ...useContainer,
    validate(PlaylistIdParamSchema, 'params'),
    playlistHandler((c) => c.analytics),
  );

  // --- Songs ---
  router.get(
    '/playlists/:playlistId/songs',
    ...useContainer,
    validate(SongPlaylistParamSchema, 'params'),
    songHandler((c) => c.listByPlaylist),
  );

  router.post(
    '/playlists/:playlistId/songs',
    ...useContainer,
    validate(SongPlaylistParamSchema, 'params'),
    validate(CreateSongSchema, 'body'),
    songHandler((c) => c.create),
  );

  router.post(
    '/playlists/:playlistId/songs/batch',
    ...useContainer,
    validate(SongPlaylistParamSchema, 'params'),
    validate(BulkCreateSongsSchema, 'body'),
    songHandler((c) => c.createBatch),
  );

  router.put(
    '/songs/:id',
    ...useContainer,
    validate(SongIdParamSchema, 'params'),
    validate(UpdateSongSchema, 'body'),
    songHandler((c) => c.update),
  );

  router.delete(
    '/songs/:id',
    ...useContainer,
    validate(SongIdParamSchema, 'params'),
    songHandler((c) => c.remove),
  );

  // --- Import (YouTube / Spotify) — auth required, stateless (no DB container needed) ---
  const importController = new ImportController();

  router.post(
    '/import/youtube',
    requireAuth,
    validate(ImportUrlSchema, 'body'),
    asyncHandler(importController.youtube),
  );

  router.post(
    '/import/spotify',
    requireAuth,
    validate(ImportUrlSchema, 'body'),
    asyncHandler(importController.spotify),
  );

  return router;
}
