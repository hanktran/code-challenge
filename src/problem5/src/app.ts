import express, { Application } from 'express';
import healthRoutes from './routes/health.routes';
import tasksRoutes from './routes/tasks.routes';
import { notFoundHandler } from './middleware/notFound';
import { errorHandler } from './middleware/errorHandler';

/**
 * Builds and configures the Express application. Kept free of side effects
 * (no listening, no process exits) so it can be imported by tests or tooling.
 */
export function createApp(): Application {
  const app = express();

  // Body parsing.
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  // Routes.
  app.use('/', healthRoutes);
  app.use('/api/tasks', tasksRoutes);

  // 404 for unmatched routes, then centralized error handling (must be last).
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
