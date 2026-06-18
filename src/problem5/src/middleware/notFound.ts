import { Request, Response } from 'express';

/**
 * Fallback handler for unmatched routes. Returns a consistent 404 JSON body.
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    },
  });
}
