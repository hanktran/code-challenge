import { closeDb, initDb } from '../db';
import { tasksRepository } from '../repositories/tasks.repository';
import { CreateTaskInput } from '../types';

// Wipes the tasks table and inserts a small set of sample tasks.
// Run with: `npm run seed`.
const samples: CreateTaskInput[] = [
  {
    title: 'Set up project repository',
    description: 'Initialize git and push the scaffold',
    status: 'done',
    priority: 5,
  },
  {
    title: 'Implement CRUD endpoints',
    description: 'POST/GET/PUT/DELETE for tasks',
    status: 'in_progress',
    priority: 8,
  },
  {
    title: 'Write API documentation',
    description: 'Document every endpoint with curl examples',
    status: 'todo',
    priority: 3,
  },
  {
    title: 'Add input validation',
    description: 'Use zod to validate request bodies and query params',
    status: 'todo',
    priority: 7,
  },
  {
    title: 'Review and refactor',
    description: null,
    status: 'todo',
    priority: 2,
  },
];

async function seed(): Promise<void> {
  await initDb();
  tasksRepository.deleteAll();
  for (const item of samples) {
    tasksRepository.create(item);
  }
  // eslint-disable-next-line no-console
  console.log(`[seed] Inserted ${samples.length} tasks.`);
  closeDb();
}

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[seed] Failed:', err);
  process.exit(1);
});
