import { z } from 'zod';
import { TASK_STATUSES } from '../types';

/**
 * Zod schemas for validating and coercing Tasks request input.
 */

const titleSchema = z.string().trim().min(1, 'title must not be empty').max(200);
const descriptionSchema = z.string().trim().max(2000).nullable();
const statusSchema = z.enum(TASK_STATUSES);
const prioritySchema = z.number().int('priority must be an integer').min(0).max(10);

/** POST /api/tasks body. */
export const createTaskSchema = z.object({
  title: titleSchema,
  description: descriptionSchema.optional(),
  status: statusSchema.optional(),
  priority: prioritySchema.optional(),
});

/**
 * PUT/PATCH /api/tasks/:id body. All fields optional, but at least one must be
 * present so the request is meaningful.
 */
export const updateTaskSchema = z
  .object({
    title: titleSchema.optional(),
    description: descriptionSchema.optional(),
    status: statusSchema.optional(),
    priority: prioritySchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update',
  });

/** Route param :id. */
export const idParamSchema = z.object({
  id: z.coerce.number().int().positive('id must be a positive integer'),
});

/**
 * Query parameters for GET /api/tasks. All inputs arrive as strings and are
 * coerced/defaulted here.
 */
export const listTasksQuerySchema = z.object({
  status: statusSchema.optional(),
  priority: z.coerce.number().int().min(0).max(10).optional(),
  q: z.string().trim().min(1).max(200).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
  sort: z.enum(['createdAt', 'updatedAt', 'priority', 'title']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateTaskBody = z.infer<typeof createTaskSchema>;
export type UpdateTaskBody = z.infer<typeof updateTaskSchema>;
export type ListTasksQueryInput = z.infer<typeof listTasksQuerySchema>;
