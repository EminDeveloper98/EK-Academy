import { describe, expect, it } from 'vitest';
import type { AxiosError, AxiosResponse } from 'axios';
import { api, getErrorMessage } from '@/lib/api-client';

describe('api-client', () => {
  it('creates axios instance with default baseURL and headers', () => {
    expect(api.defaults.baseURL).toBe('http://localhost:3001/api/v1');
    expect(api.defaults.headers['Content-Type']).toBe('application/json');
  });

  it('returns message from AxiosError response body', () => {
    const error = new Error('Network error') as AxiosError<{ message: string }>;
    error.isAxiosError = true;
    error.response = {
      data: { message: 'Invalid credentials' },
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
      config: { headers: {} },
    } as AxiosResponse<{ message: string }>;

    expect(getErrorMessage(error)).toBe('Invalid credentials');
  });

  it('returns error.message for generic Error', () => {
    const error = new Error('Something bad happened');
    expect(getErrorMessage(error)).toBe('Something bad happened');
  });

  it('returns fallback string for unknown error', () => {
    expect(getErrorMessage(undefined)).toBe('Something went wrong');
    expect(getErrorMessage(null)).toBe('Something went wrong');
  });
});
