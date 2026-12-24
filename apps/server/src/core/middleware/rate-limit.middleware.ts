import rateLimit from 'express-rate-limit';
import type { ApiErrorResponse } from '@applywise/shared';

function buildRateLimitResponse(message: string): ApiErrorResponse {
  return {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message,
    },
  };
}

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 200,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: buildRateLimitResponse('Too many requests. Please slow down and try again shortly.'),
});

export const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: buildRateLimitResponse(
    'AI request limit reached for this window. Please wait a few minutes before retrying.',
  ),
});
