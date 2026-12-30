import type { z } from 'zod';

import { env } from '@/core/config/env';
import { ApiError } from '@/core/errors/ApiError';

type RequestOptions<T> = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  token?: string;
  body?: unknown;
  schema?: z.ZodType<T>;
};

export async function apiRequest<T>(
  path: string,
  { method = 'GET', token, body, schema }: RequestOptions<T> = {},
): Promise<T> {
  const response = await fetch(`${env.apiUrl}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const payload: unknown = response.status === 204 ? undefined : await response.json();

  if (!response.ok) {
    throw new ApiError('API request failed', response.status, payload);
  }

  return schema ? schema.parse(payload) : (payload as T);
}
