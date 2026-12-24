import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from '../../config/env.js';

let adminClient: SupabaseClient | null = null;

/**
 * Service-role Supabase client used ONLY on the backend for JWT verification
 * and administrative storage cleanup. Never expose this key to the extension.
 */
export function getAdminSupabaseClient(): SupabaseClient {
  if (!adminClient) {
    adminClient = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return adminClient;
}

/**
 * Creates a user-scoped Supabase client using the caller's JWT so PostgreSQL
 * Row Level Security (RLS) is enforced as a second defense-in-depth layer.
 */
export function createUserSupabaseClient(accessToken: string): SupabaseClient {
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}
