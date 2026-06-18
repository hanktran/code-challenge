import {
  extendZodWithOpenApi,
  OpenAPIRegistry,
  OpenApiGeneratorV3,
} from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  createTaskSchema,
  idParamSchema,
  listTasksQuerySchema,
  updateTaskSchema,
} from '../validation/tasks.schema';
import { TASK_STATUSES } from '../types';

// Build the OpenAPI spec from the same zod schemas the controllers validate
// with, so the documentation can never drift from the actual contract.
extendZodWithOpenApi(z);

const registry = new OpenAPIRegistry();

// Response model for a task (documentation only).
const TaskSchema = registry.register(
  'Task',
  z.object({
    id: z.number().int().openapi({ example: 1 }),
    title: z.string().openapi({ example: 'Buy groceries' }),
    description: z.string().nullable().openapi({ example: 'Milk, eggs, bread' }),
    status: z.enum(TASK_STATUSES).openapi({ example: 'todo' }),
    priority: z.number().int().openapi({ example: 4 }),
    createdAt: z.string().openapi({ example: '2026-06-18T10:00:00.000Z' }),
    updatedAt: z.string().openapi({ example: '2026-06-18T10:00:00.000Z' }),
  }),
);

const ErrorSchema = registry.register(
  'Error',
  z.object({
    error: z.object({
      code: z.string().openapi({ example: 'NOT_FOUND' }),
      message: z.string().openapi({ example: 'Task with id 99 not found' }),
      details: z.array(z.unknown()).optional(),
    }),
  }),
);

const TaskResponse = z.object({ data: TaskSchema });
const TaskListResponse = z.object({
  data: z.array(TaskSchema),
  total: z.number().int().openapi({ example: 1 }),
  limit: z.number().int().openapi({ example: 20 }),
  offset: z.number().int().openapi({ example: 0 }),
});

const jsonError = (description: string) => ({
  description,
  content: { 'application/json': { schema: ErrorSchema } },
});

registry.registerPath({
  method: 'post',
  path: '/api/tasks',
  tags: ['Tasks'],
  summary: 'Create a task',
  request: {
    body: { content: { 'application/json': { schema: createTaskSchema } } },
  },
  responses: {
    201: {
      description: 'Task created',
      content: { 'application/json': { schema: TaskResponse } },
    },
    400: jsonError('Validation error'),
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/tasks',
  tags: ['Tasks'],
  summary: 'List tasks with filtering, search, pagination and sorting',
  request: { query: listTasksQuerySchema },
  responses: {
    200: {
      description: 'A page of tasks',
      content: { 'application/json': { schema: TaskListResponse } },
    },
    400: jsonError('Invalid query parameters'),
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/tasks/{id}',
  tags: ['Tasks'],
  summary: 'Get a task by id',
  request: { params: idParamSchema },
  responses: {
    200: {
      description: 'The task',
      content: { 'application/json': { schema: TaskResponse } },
    },
    404: jsonError('Task not found'),
  },
});

registry.registerPath({
  method: 'put',
  path: '/api/tasks/{id}',
  tags: ['Tasks'],
  summary: 'Update a task (partial update; PATCH behaves identically)',
  request: {
    params: idParamSchema,
    body: { content: { 'application/json': { schema: updateTaskSchema } } },
  },
  responses: {
    200: {
      description: 'The updated task',
      content: { 'application/json': { schema: TaskResponse } },
    },
    400: jsonError('Validation error'),
    404: jsonError('Task not found'),
  },
});

registry.registerPath({
  method: 'delete',
  path: '/api/tasks/{id}',
  tags: ['Tasks'],
  summary: 'Delete a task',
  request: { params: idParamSchema },
  responses: {
    204: { description: 'Task deleted (no content)' },
    404: jsonError('Task not found'),
  },
});

registry.registerPath({
  method: 'get',
  path: '/health',
  tags: ['Meta'],
  summary: 'Liveness check',
  responses: {
    200: {
      description: 'Service is up',
      content: {
        'application/json': {
          schema: z.object({
            status: z.string().openapi({ example: 'ok' }),
            uptime: z.number().openapi({ example: 12.34 }),
            timestamp: z.string().openapi({ example: '2026-06-18T10:00:00.000Z' }),
          }),
        },
      },
    },
  },
});

export function buildOpenApiDocument() {
  const generator = new OpenApiGeneratorV3(registry.definitions);
  return generator.generateDocument({
    openapi: '3.0.0',
    info: {
      title: 'Problem 5 — Tasks API',
      version: '1.0.0',
      description:
        'A crude (CRUD) ExpressJS + TypeScript service for managing tasks, backed by SQLite (sql.js).',
    },
    servers: [{ url: '/' }],
    tags: [
      { name: 'Tasks', description: 'CRUD operations on tasks' },
      { name: 'Meta', description: 'Service metadata' },
    ],
  });
}
