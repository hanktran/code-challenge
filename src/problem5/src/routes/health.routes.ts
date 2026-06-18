import { Router, Request, Response } from 'express';

/**
 * Liveness/health endpoint. Returns basic process information.
 */
const router = Router();

router.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
