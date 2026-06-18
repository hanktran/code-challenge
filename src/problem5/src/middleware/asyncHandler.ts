import { NextFunction, Request, Response, RequestHandler } from 'express';

/**
 * Wraps an async (or sync) route handler so that any thrown error or rejected
 * promise is forwarded to Express's error-handling middleware via `next`.
 * This avoids repetitive try/catch blocks in every controller.
 */
export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => unknown | Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
