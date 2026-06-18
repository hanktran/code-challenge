# Problem 5: A Crude Server

A small **CRUD** backend built with **ExpressJS + TypeScript**, persisting data to **SQLite** (via [`sql.js`](https://sql.js.org), SQLite compiled to WebAssembly). It exposes a REST/JSON API for managing **tasks**.

## Overview

The service implements the five CRUD operations plus a health check over a single `tasks` resource:

| Method | Path             | Description                                           |
| ------ | ---------------- | ----------------------------------------------------- |
| GET    | `/`              | Service index (lists available endpoints)             |
| GET    | `/docs`          | Interactive API documentation (Swagger UI)            |
| GET    | `/openapi.json`  | OpenAPI 3 spec (generated from the zod schemas)       |
| GET    | `/health`        | Liveness check                                        |
| POST   | `/api/tasks`     | Create a task                                         |
| GET    | `/api/tasks`     | List tasks with filtering, text search, pagination, sorting |
| GET    | `/api/tasks/:id` | Get a single task                                     |
| PUT    | `/api/tasks/:id` | Update a task (partial update allowed)                |
| PATCH  | `/api/tasks/:id` | Update a task (alias of PUT)                          |
| DELETE | `/api/tasks/:id` | Delete a task                                         |

The code uses a clean, layered architecture:

```
src/
  index.ts                      # bootstrap: init DB, start server, graceful shutdown
  app.ts                        # express app wiring (middleware + routes)
  config.ts                     # env-based configuration with defaults
  db.ts                         # SQLite connection + schema initialization
  errors.ts                     # ApiError type + factory helpers
  types.ts                      # domain types
  routes/
    health.routes.ts
    tasks.routes.ts
  controllers/
    tasks.controller.ts         # request handling, validation, status codes
  repositories/
    tasks.repository.ts         # all SQL / data access
  validation/
    tasks.schema.ts             # zod schemas
  middleware/
    asyncHandler.ts             # async-safe wrapper
    notFound.ts                 # 404 handler
    errorHandler.ts             # centralized error -> JSON
  scripts/
    seed.ts                     # sample data seeding
```

## Prerequisites

- **Node.js** 18+ (any version — no native build required)
- **npm** 9+

> **No database server to install or run, and no native build step.** This
> service uses **SQLite** via `sql.js` (SQLite compiled to WebAssembly), which is
> pure JavaScript/WASM — so `npm install` works on any OS and any Node version
> without a C/C++ compiler. On the first run it automatically creates
> `data/app.db` and the schema — see [Configuration](#configuration).

## Install

```bash
cd src/problem5
npm install
```

## Configuration

Configuration is read from environment variables (a `.env` file is supported via `dotenv`). Copy the example file and adjust as needed:

```bash
cp .env.example .env
```

| Variable   | Default        | Description                                                        |
| ---------- | -------------- | ------------------------------------------------------------------ |
| `PORT`     | `3000`         | Port the HTTP server listens on                                    |
| `DB_PATH`  | `data/app.db`  | SQLite file path (relative to project root, or absolute)           |
| `NODE_ENV` | `development`  | When `production`, internal error messages are hidden from clients |

The database file and its parent directory are created automatically on first run, and the schema is initialized if missing.

## Running

**Development** (auto-reload via `tsx watch`):

```bash
npm run dev
```

**Build + run** (compiled JavaScript):

```bash
npm run build
npm start
```

**Seed sample data** (optional; clears and repopulates the `tasks` table):

```bash
npm run seed
```

The server logs the listen URL and the database path on startup.

## Data Model

A **task**:

| Field         | Type                                  | Notes                                       |
| ------------- | ------------------------------------- | ------------------------------------------- |
| `id`          | number                                | Auto-increment primary key                  |
| `title`       | string                                | Required, 1–200 chars                       |
| `description` | string \| null                        | Optional, up to 2000 chars                  |
| `status`      | `"todo"` \| `"in_progress"` \| `"done"` | Defaults to `todo`                          |
| `priority`    | number                                | Integer 0–10, defaults to `0`               |
| `createdAt`   | string (ISO-8601 UTC)                 | Set on creation                             |
| `updatedAt`   | string (ISO-8601 UTC)                 | Updated on every modification               |

### Response envelopes

- Single resource: `{ "data": { ...task } }`
- Collection: `{ "data": [ ...tasks ], "total": <int>, "limit": <int>, "offset": <int> }`
- Error: `{ "error": { "code": "<CODE>", "message": "...", "details"?: ... } }`

### Status codes

| Code | When                                  |
| ---- | ------------------------------------- |
| 200  | Successful read/update               |
| 201  | Resource created                     |
| 204  | Resource deleted (no body)           |
| 400  | Validation / malformed JSON          |
| 404  | Resource or route not found          |
| 500  | Unexpected server error              |

## API Reference

Base URL assumes `http://localhost:3000`.

> 💡 For interactive, try-it-out documentation, open **http://localhost:3000/docs**
> (Swagger UI). The raw OpenAPI 3 spec is at `/openapi.json`. Both are generated
> from the same zod validation schemas, so they always match the implementation.

### `GET /health`

```bash
curl http://localhost:3000/health
```

```json
{ "status": "ok", "uptime": 12.34, "timestamp": "2026-06-16T10:00:00.000Z" }
```

---

### `POST /api/tasks`

Create a task. Body fields: `title` (required), `description`, `status`, `priority`.

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy groceries","description":"Milk, eggs, bread","status":"todo","priority":4}'
```

**201 Created**

```json
{
  "data": {
    "id": 1,
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "status": "todo",
    "priority": 4,
    "createdAt": "2026-06-16T10:00:00.000Z",
    "updatedAt": "2026-06-16T10:00:00.000Z"
  }
}
```

**400 Validation error**

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":""}'
```

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [{ "path": "title", "message": "title must not be empty" }]
  }
}
```

---

### `GET /api/tasks`

List tasks. Supported query parameters:

| Param      | Type   | Default      | Description                                            |
| ---------- | ------ | ------------ | ------------------------------------------------------ |
| `status`   | enum   | —            | Filter by `todo` \| `in_progress` \| `done`            |
| `priority` | int    | —            | Filter by exact priority (0–10)                        |
| `q`        | string | —            | Case-insensitive substring search on `title`           |
| `limit`    | int    | `20`         | Page size (1–100)                                      |
| `offset`   | int    | `0`          | Number of rows to skip                                 |
| `sort`     | enum   | `createdAt`  | `createdAt` \| `updatedAt` \| `priority` \| `title`    |
| `order`    | enum   | `desc`       | `asc` \| `desc`                                        |

```bash
curl "http://localhost:3000/api/tasks?status=todo&q=groc&limit=10&sort=priority&order=desc"
```

**200 OK**

```json
{
  "data": [
    {
      "id": 1,
      "title": "Buy groceries",
      "description": "Milk, eggs, bread",
      "status": "todo",
      "priority": 4,
      "createdAt": "2026-06-16T10:00:00.000Z",
      "updatedAt": "2026-06-16T10:00:00.000Z"
    }
  ],
  "total": 1,
  "limit": 10,
  "offset": 0
}
```

---

### `GET /api/tasks/:id`

```bash
curl http://localhost:3000/api/tasks/1
```

**200 OK**

```json
{
  "data": {
    "id": 1,
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "status": "todo",
    "priority": 4,
    "createdAt": "2026-06-16T10:00:00.000Z",
    "updatedAt": "2026-06-16T10:00:00.000Z"
  }
}
```

**404 Not Found**

```json
{ "error": { "code": "NOT_FOUND", "message": "Task with id 99 not found" } }
```

---

### `PUT /api/tasks/:id` and `PATCH /api/tasks/:id`

Partial update — send only the fields you want to change. At least one field is required.

```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress","priority":9}'
```

**200 OK**

```json
{
  "data": {
    "id": 1,
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "status": "in_progress",
    "priority": 9,
    "createdAt": "2026-06-16T10:00:00.000Z",
    "updatedAt": "2026-06-16T10:05:00.000Z"
  }
}
```

---

### `DELETE /api/tasks/:id`

```bash
curl -i -X DELETE http://localhost:3000/api/tasks/1
```

**204 No Content** (empty body). Returns **404** if the task does not exist.

## Notes & Assumptions

- **`sql.js` (WASM SQLite)** was chosen so the project installs and runs on any OS and any Node version with **no native build step** — important when the reviewer's environment is unknown. It is real SQLite with a synchronous query API, which keeps the repository layer simple. The database is held in memory and its byte image is written back to `data/app.db` after each write (`persist()` in `db.ts`); on startup an existing file is loaded back in. The Express handlers are still wrapped in an async-safe handler so thrown errors are routed to the centralized error middleware.
- **Persistence trade-off:** writing the full database image on every mutation is simple and correct for this scale. For a high-write workload you would batch/debounce the writes or use a server-based database — noted as a deliberate simplification.
- **`PUT` is implemented as a partial update** (same as `PATCH`) rather than a full replace, which is pragmatic for this resource. Both verbs are accepted.
- **Text search (`q`)** uses SQL `LIKE '%...%'` on `title` and is case-insensitive for ASCII (SQLite default `NOCASE`-style behavior for the `LIKE` operator).
- **`priority`** is constrained to integers 0–10 by validation and a non-null default of `0` in the schema.
- Timestamps are stored and returned as **ISO-8601 UTC strings**.
- A secondary sort by `id` is appended to every list query to guarantee a **stable, deterministic ordering**.
- **Error handling** works at two levels: a centralized Express error middleware (registered last) converts `ZodError`, `ApiError`, and malformed JSON into a consistent JSON shape, while process-level `uncaughtException` / `unhandledRejection` handlers log the failure and shut down gracefully rather than leaving the process in an undefined state.
- There is **no authentication** — this is intentionally a minimal "crude" server.
