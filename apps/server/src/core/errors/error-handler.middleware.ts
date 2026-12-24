import type { NextFunction, Request, Response } from 'express';
import type { ApiErrorResponse } from '@applywise/shared';
import multer from 'multer';
import { ZodError } from 'zod';
import { logger } from '../logger/logger.js';
import { AppError } from './app-error.js';

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const requestId = req.requestId;

  if (err instanceof AppError) {
    logger.warn(
      { requestId, code: err.code, statusCode: err.statusCode, message: err.message },
      'Operational error',
    );
    const body: ApiErrorResponse = {
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
        requestId,
      },
    };
    res.status(err.statusCode).json(body);
    return;
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    const body: ApiErrorResponse = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request payload',
        details,
        requestId,
      },
    };
    res.status(400).json(body);
    return;
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the 5 MB size limit'
        : err.message;
    const body: ApiErrorResponse = {
      success: false,
      error: {
        code: 'UPLOAD_ERROR',
        message,
        requestId,
      },
    };
    res.status(400).json(body);
    return;
  }

  logger.error({ requestId, err }, 'Unhandled server error');
  const body: ApiErrorResponse = {
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred. Please try again.',
      requestId,
    },
  };
  res.status(500).json(body);
}
