import type { Request, Response } from 'express';
import type { PlaylistService } from '../services/playlistService.js';
import { AppError } from '../utils/AppError.js';

export class PlaylistController {
  constructor(private readonly service: PlaylistService) {}

  list = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const items = await this.service.listForUser(userId);
    res.json({ success: true, data: items });
  };

  get = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params as { id: string };
    if (!id) throw AppError.badRequest('Missing id');
    const item = await this.service.getById(id, userId);
    res.json({ success: true, data: item });
  };

  create = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const item = await this.service.create(req.body, userId);
    res.status(201).json({ success: true, data: item });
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

  analytics = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params as { id: string };
    if (!id) throw AppError.badRequest('Missing id');
    const result = await this.service.getAnalytics(id, userId);
    res.json({ success: true, data: result });
  };
}
