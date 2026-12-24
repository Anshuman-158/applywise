import { API_PREFIX } from '@applywise/shared';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { v1Router } from './api/v1/router.js';
import { env } from './config/env.js';
import { NotFoundError } from './core/errors/app-error.js';
import { errorHandler } from './core/errors/error-handler.middleware.js';
import { apiRateLimiter } from './core/middleware/rate-limit.middleware.js';
import { requestLogger } from './core/middleware/request-logger.middleware.js';

function isAllowedOrigin(origin: string | undefined, allowedPatterns: string[]): boolean {
  if (!origin) return true; // Allows server-to-server, curl, Supertest
  return allowedPatterns.some((pattern) => {
    if (pattern === '*') return true;
    if (pattern === 'chrome-extension://*') {
      return /^chrome-extension:\/\/[a-p]{32}$/.test(origin);
    }
    if (pattern.endsWith('*')) {
      const prefix = pattern.slice(0, -1);
      return origin.startsWith(prefix) && origin.length > prefix.length;
    }
    return origin === pattern;
  });
}

export function createApp(): Express {
  const app = express();
  const allowedOrigins = env.CORS_ALLOWED_ORIGINS.split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (isAllowedOrigin(origin, allowedOrigins)) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(requestLogger);
  app.use(apiRateLimiter);

  app.use(API_PREFIX, v1Router);

  app.use((req, _res, next) => {
    next(new NotFoundError(`Route not found: ${req.method} ${req.originalUrl}`));
  });

  app.use(errorHandler);

  return app;
}
