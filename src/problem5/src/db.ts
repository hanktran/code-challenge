import fs from 'node:fs';
import path from 'node:path';
import initSqlJs, { Database, SqlValue } from 'sql.js';
import { config } from './config';

// sql.js is SQLite compiled to WebAssembly: pure JS, no native build step, so it
// installs and runs on any OS and any modern Node version. The database lives in
// memory and is persisted to a file by exporting its byte image after each write.

export type Params = Record<string, SqlValue>;

let db: Database | null = null;

export async function initDb(): Promise<void> {
  if (db) return;

  const SQL = await initSqlJs({
    locateFile: (file) => path.join(path.dirname(require.resolve('sql.js')), file),
  });

  const dir = path.dirname(config.dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  db = fs.existsSync(config.dbPath)
    ? new SQL.Database(fs.readFileSync(config.dbPath))
    : new SQL.Database();

  db.run('PRAGMA foreign_keys = ON');
  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT    NOT NULL,
      description TEXT,
      status      TEXT    NOT NULL DEFAULT 'todo'
                  CHECK (status IN ('todo', 'in_progress', 'done')),
      priority    INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT    NOT NULL,
      updated_at  TEXT    NOT NULL
    );
  `);
  db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_status   ON tasks (status);`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks (priority);`);

  persist();
}

function instance(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDb() before use.');
  }
  return db;
}

// Writes the in-memory database image to disk. Called after every mutation.
export function persist(): void {
  if (!db) return;
  fs.writeFileSync(config.dbPath, Buffer.from(db.export()));
}

// Persists and releases the connection — used for graceful shutdown and the seed script.
export function closeDb(): void {
  if (!db) return;
  persist();
  db.close();
  db = null;
}

// sql.js binds named parameters using their `:`/`@`/`$` sigil as the object key,
// so we accept bare keys (`title`) and add the `:` prefix here.
function withSigil(params: Params): Params {
  const bound: Params = {};
  for (const [key, value] of Object.entries(params)) {
    bound[`:${key}`] = value;
  }
  return bound;
}

export function all<T>(sql: string, params: Params = {}): T[] {
  const stmt = instance().prepare(sql);
  try {
    if (Object.keys(params).length > 0) stmt.bind(withSigil(params));
    const rows: T[] = [];
    while (stmt.step()) rows.push(stmt.getAsObject() as T);
    return rows;
  } finally {
    stmt.free();
  }
}

export function get<T>(sql: string, params: Params = {}): T | undefined {
  return all<T>(sql, params)[0];
}

// Runs an INSERT/UPDATE/DELETE, then persists. Returns the affected row count
// and the last inserted row id.
export function run(
  sql: string,
  params: Params = {},
): { changes: number; lastInsertRowid: number } {
  const conn = instance();
  const stmt = conn.prepare(sql);
  try {
    if (Object.keys(params).length > 0) stmt.bind(withSigil(params));
    stmt.step();
  } finally {
    stmt.free();
  }
  const changes = conn.getRowsModified();
  const lastId = get<{ id: number }>('SELECT last_insert_rowid() AS id');
  persist();
  return { changes, lastInsertRowid: lastId?.id ?? 0 };
}
