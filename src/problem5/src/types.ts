/**
 * Domain types for the Tasks resource.
 */

export const TASK_STATUSES = ['todo', 'in_progress', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

/**
 * A task as stored in the database and returned by the API.
 * Timestamps are ISO-8601 strings (UTC).
 */
export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Raw row shape as stored in SQLite (snake_case columns).
 */
export interface TaskRow {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: number;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: number;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: number;
}

export type SortField = 'createdAt' | 'updatedAt' | 'priority' | 'title';
export type SortDirection = 'asc' | 'desc';

export interface ListTasksQuery {
  status?: TaskStatus;
  priority?: number;
  q?: string;
  limit: number;
  offset: number;
  sort: SortField;
  order: SortDirection;
}

export interface ListTasksResult {
  data: Task[];
  total: number;
  limit: number;
  offset: number;
}
