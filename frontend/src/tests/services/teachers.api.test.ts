import { describe, expect, it, vi, afterEach } from 'vitest';

vi.mock('@/lib/api-client', () => ({
  api: {
    get: vi.fn(),
  },
}));

import { teachersApi } from '@/api/teachers.api';
import { api } from '@/lib/api-client';

const mockGet = vi.mocked(api.get);

describe('teachersApi', () => {
  afterEach(() => {
    mockGet.mockReset();
  });

  it('fetches teacher list with query params', async () => {
    mockGet.mockResolvedValueOnce({
      data: { data: { teachers: [], pagination: { total: 0, totalPages: 0 } } },
    });

    const result = await teachersApi.getAll({ search: 'math', page: 1 });

    expect(mockGet).toHaveBeenCalledWith('/teachers', { params: { search: 'math', page: 1 } });
    expect(result).toEqual({ teachers: [], pagination: { total: 0, totalPages: 0 } });
  });

  it('fetches featured teachers', async () => {
    const expected = [{ id: '1', slug: 'ivan', name: 'Ivan', headline: 'Teacher' }];
    mockGet.mockResolvedValueOnce({ data: { data: expected } });

    const result = await teachersApi.getFeatured(3);

    expect(mockGet).toHaveBeenCalledWith('/teachers/featured', { params: { limit: 3 } });
    expect(result).toEqual(expected);
  });

  it('fetches teacher by slug', async () => {
    const expected = { id: '1', slug: 'ivan', name: 'Ivan' };
    mockGet.mockResolvedValueOnce({ data: { data: expected } });

    const result = await teachersApi.getBySlug('ivan');

    expect(mockGet).toHaveBeenCalledWith('/teachers/ivan');
    expect(result).toEqual(expected);
  });
});
