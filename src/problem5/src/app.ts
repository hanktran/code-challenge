import express, { Application } from 'express';
import swaggerUi from 'swagger-ui-express';
import healthRoutes from './routes/health.routes';
import tasksRoutes from './routes/tasks.routes';
import { notFoundHandler } from './middleware/notFound';
import { errorHandler } from './middleware/errorHandler';
import { buildOpenApiDocument } from './docs/openapi';

/**
 * Builds and configures the Express application. Kept free of side effects
 * (no listening, no process exits) so it can be imported by tests or tooling.
 */
export function createApp(): Application {
  const app = express();

  // Body parsing.
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  // Interactive API docs (Swagger UI) + the raw OpenAPI spec, both generated
  // from the same zod schemas used for request validation.
  const openApiDocument = buildOpenApiDocument();
  app.get('/openapi.json', (_req, res) => res.json(openApiDocument));
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

  // Root: a friendly index so the base URL lists the available endpoints
  // instead of returning a 404.
  app.get('/', (_req, res) => {
    res.json({
      service: 'problem5-crude-server',
      status: 'ok',
      docs: 'GET /docs',
      openapi: 'GET /openapi.json',
      endpoints: {
        health: 'GET /health',
        listTasks: 'GET /api/tasks',
        createTask: 'POST /api/tasks',
        getTask: 'GET /api/tasks/:id',
        updateTask: 'PUT|PATCH /api/tasks/:id',
        deleteTask: 'DELETE /api/tasks/:id',
      },
    });
  });

  // Routes.
  app.use('/', healthRoutes);
  app.use('/api/tasks', tasksRoutes);

  // 404 for unmatched routes, then centralized error handling (must be last).
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
