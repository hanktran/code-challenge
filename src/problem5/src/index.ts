import { createApp } from './app';
import { config } from './config';
import { closeDb, initDb } from './db';

// Bootstrap: initialise the database, start the HTTP server, and wire up
// graceful shutdown plus process-level error safety nets.
async function main(): Promise<void> {
  // Initialise the DB up front so schema/load failures surface at startup.
  await initDb();

  const app = createApp();
  const server = app.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`[problem5] Server listening on http://localhost:${config.port}`);
    // eslint-disable-next-line no-console
    console.log(`[problem5] Using database at ${config.dbPath}`);
  });

  // Close the server and DB, then exit. `exitCode` is 0 for a clean signal-driven
  // shutdown and 1 when triggered by a fatal error.
  const shutdown = (reason: string, exitCode = 0): void => {
    // eslint-disable-next-line no-console
    console.log(`\n[problem5] ${reason}, shutting down...`);
    server.close(() => {
      closeDb();
      // eslint-disable-next-line no-console
      console.log('[problem5] Shutdown complete.');
      process.exit(exitCode);
    });
    // Don't let a hung connection block shutdown indefinitely.
    setTimeout(() => process.exit(exitCode), 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('Received SIGINT'));
  process.on('SIGTERM', () => shutdown('Received SIGTERM'));

  // Process-level safety nets for errors that escape the request lifecycle.
  // The process is left in an undefined state after these, so we log and exit
  // rather than attempt to continue serving traffic.
  process.on('uncaughtException', (err) => {
    // eslint-disable-next-line no-console
    console.error('[problem5] Uncaught exception:', err);
    shutdown('Uncaught exception', 1);
  });

  process.on('unhandledRejection', (reason) => {
    // eslint-disable-next-line no-console
    console.error('[problem5] Unhandled promise rejection:', reason);
    shutdown('Unhandled rejection', 1);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[problem5] Fatal startup error:', err);
  process.exit(1);
});
