import express from 'express';
import { config } from './config/env';
import { initDatabase } from './config/database';
import { corsMiddleware } from './middleware/cors';
import { errorHandler } from './middleware/errorHandler';
import { router } from './routes';

const app = express();

// Middleware
app.use(corsMiddleware);
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api', router);

// Error handler (must be last)
app.use(errorHandler);

// Start server
async function start() {
  try {
    await initDatabase();
    console.log('Connected to MySQL database');
  } catch (err) {
    console.warn('Could not connect to MySQL:', (err as Error).message);
    console.warn('API will start but database features will not work.');
    console.warn('Make sure MySQL is running and .env is configured.');
  }

  app.listen(config.port, () => {
    console.log(`API server running on http://localhost:${config.port}`);
    console.log(`Environment: ${config.appEnv} (NODE_ENV=${config.nodeEnv})`);
  });
}

start();
