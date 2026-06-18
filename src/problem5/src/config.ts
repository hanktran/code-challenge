import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Centralized application configuration sourced from environment variables.
 * All values have sensible defaults so the app can run with zero setup.
 */
export interface AppConfig {
  port: number;
  dbPath: string;
  nodeEnv: string;
}

const projectRoot = path.resolve(__dirname, '..');

function resolveDbPath(value: string): string {
  return path.isAbsolute(value) ? value : path.resolve(projectRoot, value);
}

export const config: AppConfig = {
  port: Number(process.env.PORT) || 3000,
  dbPath: resolveDbPath(process.env.DB_PATH || 'data/app.db'),
  nodeEnv: process.env.NODE_ENV || 'development',
};
