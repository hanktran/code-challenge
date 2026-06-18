import { Request, Response } from 'express';
import { tasksRepository } from '../repositories/tasks.repository';
import { ApiError } from '../errors';
import {
  createTaskSchema,
  idParamSchema,
  listTasksQuerySchema,
  updateTaskSchema,
} from '../validation/tasks.schema';
import { ListTasksQuery } from '../types';

/**
 * HTTP controllers for the Tasks resource. Each handler validates input with
 * zod, delegates persistence to the repository, and returns the appropriate
 * status code. Validation and "not found" conditions throw ApiError/ZodError,
 * which the centralized error handler converts to JSON responses.
 */
export const tasksController = {
  /** POST /api/tasks */
  create(req: Request, res: Response): void {
    const body = createTaskSchema.parse(req.body);
    const task = tasksRepository.create(body);
    res.status(201).json({ data: task });
  },

  /** GET /api/tasks */
  list(req: Request, res: Response): void {
    const parsed = listTasksQuerySchema.parse(req.query);
    const query: ListTasksQuery = {
      status: parsed.status,
      priority: parsed.priority,
      q: parsed.q,
      limit: parsed.limit,
      offset: parsed.offset,
      sort: parsed.sort,
      order: parsed.order,
    };
    const result = tasksRepository.list(query);
    res.status(200).json(result);
  },

  /** GET /api/tasks/:id */
  getById(req: Request, res: Response): void {
    const { id } = idParamSchema.parse(req.params);
    const task = tasksRepository.findById(id);
    if (!task) {
      throw ApiError.notFound(`Task with id ${id} not found`);
    }
    res.status(200).json({ data: task });
  },

  /** PUT/PATCH /api/tasks/:id */
  update(req: Request, res: Response): void {
    const { id } = idParamSchema.parse(req.params);
    const body = updateTaskSchema.parse(req.body);
    const task = tasksRepository.update(id, body);
    if (!task) {
      throw ApiError.notFound(`Task with id ${id} not found`);
    }
    res.status(200).json({ data: task });
  },

  /** DELETE /api/tasks/:id */
  remove(req: Request, res: Response): void {
    const { id } = idParamSchema.parse(req.params);
    const deleted = tasksRepository.delete(id);
    if (!deleted) {
      throw ApiError.notFound(`Task with id ${id} not found`);
    }
    res.status(204).send();
  },
};
