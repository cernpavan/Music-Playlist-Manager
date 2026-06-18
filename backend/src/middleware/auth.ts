import type { Request, Response, NextFunction } from 'express';
import { verifyJwt } from '../lib/supabase.js';
import { AppError } from '../utils/AppError.js';

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.toLowerCase().startsWith('bearer ')) {
      throw AppError.unauthorized('Missing bearer token');
    }
    const token = header.slice(7).trim();
    if (!token) throw AppError.unauthorized('Empty bearer token');

    const result = await verifyJwt(token);
    if (!result.ok) throw AppError.unauthorized(result.error);

    req.user = {
      id: result.user.id,
      email: result.user.email ?? null,
      jwt: token,
    };
    next();
  } catch (err) {
    next(err);
  }
}
