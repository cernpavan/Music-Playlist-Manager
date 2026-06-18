import type { Request, Response } from 'express';
import type { SongService } from '../services/songService.js';
import { AppError } from '../utils/AppError.js';

export class SongController {
  constructor(private readonly service: SongService) {}

  listByPlaylist = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { playlistId } = req.params as { playlistId: string };
    if (!playlistId) throw AppError.badRequest('Missing playlistId');
    const items = await this.service.listByPlaylist(playlistId, userId);
    res.json({ success: true, data: items });
  };

  create = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { playlistId } = req.params as { playlistId: string };
    if (!playlistId) throw AppError.badRequest('Missing playlistId');
    const item = await this.service.create(playlistId, req.body, userId);
    res.status(201).json({ success: true, data: item });
  };

  createBatch = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { playlistId } = req.params as { playlistId: string };
    if (!playlistId) throw AppError.badRequest('Missing playlistId');
    const { songs } = req.body as { songs: unknown[] };
    const items = await this.service.createBatch(
      playlistId,
      songs as Parameters<SongService['createBatch']>[1],
      userId,
    );
    res.status(201).json({ success: true, data: items });
  };

  update = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params as { id: string };
    if (!id) throw AppError.badRequest('Missing id');
    const item = await this.service.update(id, req.body, userId);
    res.json({ success: true, data: item });
  };

  remove = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params as { id: string };
    if (!id) throw AppError.badRequest('Missing id');
    await this.service.delete(id, userId);
    res.status(204).send();
  };
}
