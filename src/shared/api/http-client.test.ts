import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { syntheticLotList } from '@/test/fixtures/synthetic-api';

import { ApiError } from './api-error';
import { LotListResponseSchema } from './contracts';
import { getLots } from './endpoints';
import { buildUrl, requestJson } from './http-client';

function mockFetch(response: Response | Error) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

async function captureError(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof ApiError) return error;
    throw error;
  }
  throw new Error('expected the request to fail');
}

afterEach(() => vi.restoreAllMocks());

describe('buildUrl', () => {
  it('drops empty query values', () => {
    expect(buildUrl('/lots', { a: 'x', b: undefined, c: null, d: '', e: 0 })).toBe('http://localhost:4000/api/lots?a=x&e=0');
  });
});

describe('requestJson', () => {
  it('returns parsed data on success', async () => {
    mockFetch(json(syntheticLotList));
    await expect(requestJson('/lots', { schema: LotListResponseSchema })).resolves.toEqual(syntheticLotList);
  });

  it('maps the backend error envelope', async () => {
    mockFetch(json({ error: { code: 'LOT_NOT_FOUND', message: 'No such lot' } }, 404));
    const error = await captureError(requestJson('/lots/1', { schema: z.unknown() }));
    expect(error).toMatchObject({ code: 'LOT_NOT_FOUND', status: 404, isTransient: false });
  });

  it('maps a non-envelope 5xx to a transient INTERNAL_ERROR', async () => {
    mockFetch(new Response('<html>Bad gateway</html>', { status: 502 }));
    const error = await captureError(requestJson('/lots', { schema: z.unknown() }));
    expect(error).toMatchObject({ code: 'INTERNAL_ERROR', status: 502, isTransient: true });
  });

  it('maps fetch failures to NETWORK', async () => {
    mockFetch(new TypeError('Failed to fetch'));
    const error = await captureError(requestJson('/lots', { schema: z.unknown() }));
    expect(error).toMatchObject({ code: 'NETWORK', status: 0, isTransient: true });
  });

  it('rejects responses that break the contract', async () => {
    mockFetch(json({ items: 'not an array' }));
    const error = await captureError(requestJson('/lots', { schema: LotListResponseSchema }));
    expect(error.code).toBe('CONTRACT_MISMATCH');
  });
});

describe('getLots', () => {
  it('sends profile params all together, or none', async () => {
    const spy = mockFetch(json(syntheticLotList));
    await getLots({ page: 1, pageSize: 20, profile: { categories: ['furniture', 'construction'], regions: [], maxContractValue: 5e8 } });
    const withProfile = new URL(String(spy.mock.calls[0]![0]));
    expect(withProfile.searchParams.get('profileCategories')).toBe('furniture,construction');
    expect(withProfile.searchParams.get('maxContractValue')).toBe('500000000');
    expect(withProfile.searchParams.get('status')).toBe('open');

    spy.mockResolvedValueOnce(json(syntheticLotList));
    await getLots({ page: 2, pageSize: 20, profile: null, category: 'furniture' });
    const withoutProfile = new URL(String(spy.mock.calls[1]![0]));
    expect(withoutProfile.searchParams.has('profileCategories')).toBe(false);
    expect(withoutProfile.searchParams.has('maxContractValue')).toBe(false);
    expect(withoutProfile.searchParams.get('category')).toBe('furniture');
    expect(withoutProfile.searchParams.get('page')).toBe('2');
  });
});
