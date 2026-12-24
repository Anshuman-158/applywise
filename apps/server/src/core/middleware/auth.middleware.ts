import type { NextFunction, Request, Response } from 'express';
import { AuthError } from '../errors/app-error.js';
import { getAdminSupabaseClient } from '../../infra/supabase/supabase.client.js';

export interface VerifiedUser {
  id: string;
  email?: string;
  accessToken: string;
}

export type TokenVerifier = (token: string) => Promise<{ id: string; email?: string } | null>;

const defaultTokenVerifier: TokenVerifier = async (token) => {
  const supabase = getAdminSupabaseClient();
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return null;
  }
  return { id: data.user.id, email: data.user.email };
};

export function createAuthMiddleware(verifier: TokenVerifier = defaultTokenVerifier) {
  return async function authMiddleware(
    req: Request,
    _res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new AuthError('Missing or invalid Authorization header');
      }

      const token = authHeader.slice('Bearer '.length).trim();
      if (!token) {
        throw new AuthError('Empty bearer token');
      }

      const verified = await verifier(token);
      if (!verified) {
        throw new AuthError('Invalid or expired session token');
      }

      req.user = {
        id: verified.id,
        email: verified.email,
        accessToken: token,
      };
      next();
    } catch (err) {
      next(err);
    }
  };
}

export const requireAuth = createAuthMiddleware();
