import { all, get, Params, run } from '../db';
import {
  CreateTaskInput,
  ListTasksQuery,
  ListTasksResult,
  SortField,
  Task,
  TaskRow,
  UpdateTaskInput,
} from '../types';

// Data-access layer for tasks: all SQL lives here, and rows (snake_case) are
// mapped to domain objects (camelCase) on the way out.

const SORT_COLUMN: Record<SortField, string> = {
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  priority: 'priority',
  title: 'title',
};

function mapRow(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function nowIso(): string {
  return new Date().toISOString();
}

export const tasksRepository = {
  create(input: CreateTaskInput): Task {
    const now = nowIso();
    const result = run(
      `INSERT INTO tasks (title, description, status, priority, created_at, updated_at)
       VALUES (:title, :description, :status, :priority, :created_at, :updated_at)`,
      {
        title: input.title,
        description: input.description ?? null,
        status: input.status ?? 'todo',
        priority: input.priority ?? 0,
        created_at: now,
        updated_at: now,
      },
    );

    const created = this.findById(result.lastInsertRowid);
    if (!created) {
      throw new Error('Failed to load task immediately after insert');
    }
    return created;
  },

  findById(id: number): Task | null {
    const row = get<TaskRow>('SELECT * FROM tasks WHERE id = :id', { id });
    return row ? mapRow(row) : null;
  },

  list(query: ListTasksQuery): ListTasksResult {
    const where: string[] = [];
    const params: Params = {};

    if (query.status !== undefined) {
      where.push('status = :status');
      params.status = query.status;
    }
    if (query.priority !== undefined) {
      where.push('priority = :priority');
      params.priority = query.priority;
    }
    if (query.q !== undefined) {
      where.push('title LIKE :q');
      params.q = `%${query.q}%`;
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const sortColumn = SORT_COLUMN[query.sort];
    const direction = query.order === 'asc' ? 'ASC' : 'DESC';

    const totalRow = get<{ count: number }>(
      `SELECT COUNT(*) AS count FROM tasks ${whereClause}`,
      params,
    );

    const rows = all<TaskRow>(
      `SELECT * FROM tasks
       ${whereClause}
       ORDER BY ${sortColumn} ${direction}, id ${direction}
       LIMIT :limit OFFSET :offset`,
      { ...params, limit: query.limit, offset: query.offset },
    );

    return {
      data: rows.map(mapRow),
      total: totalRow?.count ?? 0,
      limit: query.limit,
      offset: query.offset,
    };
  },

  update(id: number, input: UpdateTaskInput): Task | null {
    const sets: string[] = [];
    const params: Params = { id };

    if (input.title !== undefined) {
      sets.push('title = :title');
      params.title = input.title;
    }
    if (input.description !== undefined) {
      sets.push('description = :description');
      params.description = input.description;
    }
    if (input.status !== undefined) {
      sets.push('status = :status');
      params.status = input.status;
    }
    if (input.priority !== undefined) {
      sets.push('priority = :priority');
      params.priority = input.priority;
    }

    // Nothing to update (guarded earlier by validation) -> return current.
    if (sets.length === 0) {
      return this.findById(id);
    }

    sets.push('updated_at = :updated_at');
    params.updated_at = nowIso();

    const result = run(`UPDATE tasks SET ${sets.join(', ')} WHERE id = :id`, params);
    if (result.changes === 0) {
      return null;
    }
    return this.findById(id);
  },

  delete(id: number): boolean {
    return run('DELETE FROM tasks WHERE id = :id', { id }).changes > 0;
  },

  deleteAll(): void {
    run('DELETE FROM tasks');
  },
};
