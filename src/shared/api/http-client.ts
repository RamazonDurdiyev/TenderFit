/**
 * Minimal typed JSON client for the TenderFit backend.
 *
 * - Builds URLs from `env.apiBaseUrl`.
 * - Applies a timeout on top of the caller's abort signal.
 * - Maps the backend error envelope to ApiError.
 * - Parses successful bodies with a zod schema (contract check).
 */

import type { z } from 'zod';

import { env } from '@/config/env';

import { ApiError } from './api-error';
import { ErrorEnvelopeSchema } from './contracts';

export type QueryValue = string | number | undefined | null;

export interface RequestOptions<S extends z.ZodType> {
  method?: 'GET' | 'POST';
  query?: Record<string, QueryValue>;
  body?: unknown;
  schema: S;
  signal?: AbortSignal;
}

export function buildUrl(path: string, query: Record<string, QueryValue> = {}): string {
  const url = new URL(`${env.apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`);
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}

export async function requestJson<S extends z.ZodType>(path: string, options: RequestOptions<S>): Promise<z.infer<S>> {
  const { method = 'GET', query, body, schema, signal } = options;
  const timeout = AbortSignal.timeout(env.apiTimeoutMs);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: combined,
    });
  } catch (error) {
    if (timeout.aborted) throw new ApiError('TIMEOUT', 0, 'Request timed out');
    // Caller-initiated aborts (e.g. TanStack Query cancelling) propagate unchanged.
    if (signal?.aborted) throw error;
    throw new ApiError('NETWORK', 0, error instanceof Error ? error.message : 'Network error');
  }

  const payload = await readJson(response);

  if (!response.ok) {
    const envelope = ErrorEnvelopeSchema.safeParse(payload);
    if (envelope.success) {
      throw new ApiError(envelope.data.error.code, response.status, envelope.data.error.message);
    }
    throw new ApiError(response.status >= 500 ? 'INTERNAL_ERROR' : `HTTP_${response.status}`, response.status, response.statusText);
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new ApiError('CONTRACT_MISMATCH', response.status, `Response of ${method} ${path} does not match the contract: ${parsed.error.message}`);
  }
  return parsed.data;
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}
