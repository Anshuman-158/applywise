import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './core/logger/logger.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, aiProvider: env.AI_PROVIDER }, 'ApplyWise server started');
});

function shutdown(signal: string): void {
  logger.info({ signal }, 'Shutting down ApplyWise server');
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
