import dotenv from 'dotenv';
import path from 'path';

// Load environment-specific .env file based on APP_ENV
// Priority: APP_ENV env var → NODE_ENV → defaults to 'local'
const appEnv = process.env.APP_ENV || process.env.NODE_ENV || 'local';
const envMap: Record<string, string> = {
  local: '.env.local',
  development: '.env.local',
  staging: '.env.staging',
  alpha: '.env.alpha',
  production: '.env.production',
};

const envFile = envMap[appEnv] || '.env.local';

// Load the base .env first (if it exists), then override with environment-specific file
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, `../../${envFile}`), override: true });

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  appEnv,

  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? 'password',
    name: process.env.DB_NAME || 'mfe_app',
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },

  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(','),
} as const;
