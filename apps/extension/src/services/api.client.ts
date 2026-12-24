import type { ApiResponse } from '@applywise/shared';
import { supabase } from './supabase.client';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1'
).replace(/\/$/, '');

async function getAccessToken(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new ApiClientError('Please sign in to continue.', 401, 'UNAUTHORIZED');
  }
  return token;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: unknown;
    formData?: FormData;
  } = {},
): Promise<T> {
  const token = await getAccessToken();
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  let bodyPayload: BodyInit | undefined;
  if (options.formData) {
    bodyPayload = options.formData;
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    bodyPayload = JSON.stringify(options.body);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: bodyPayload,
    });
  } catch {
    throw new ApiClientError(
      'Unable to reach the ApplyWise backend. Make sure the server is running.',
      0,
      'NETWORK_ERROR',
    );
  }

  const json = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || !json || !json.success) {
    const message =
      json && !json.success
        ? json.error.message
        : `Request failed with status ${response.status}`;
    const code = json && !json.success ? json.error.code : 'HTTP_ERROR';
    throw new ApiClientError(message, response.status, code);
  }

  return json.data;
}
