import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { logger } from '../logger/logger.js';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const requestId =
    (typeof req.headers['x-request-id'] === 'string' && req.headers['x-request-id']) ||
    crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader('x-request-id', requestId);

  const start = performance.now();

  res.on('finish', () => {
    const durationMs = Math.round(performance.now() - start);
    logger.info(
      {
        requestId,
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs,
        userId: req.user?.id,
      },
      'HTTP request completed',
    );
  });

  next();
}
