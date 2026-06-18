import type { Request, Response } from 'express';
import { importFromYouTube } from '../services/youtubeService.js';
import { importFromSpotify } from '../services/spotifyService.js';

export class ImportController {
  youtube = async (req: Request, res: Response) => {
    const { url } = req.body as { url: string };
    const song = await importFromYouTube(url);
    res.json({ success: true, data: song });
  };

  spotify = async (req: Request, res: Response) => {
    const { url } = req.body as { url: string };
    const song = await importFromSpotify(url);
    res.json({ success: true, data: song });
  };
}
