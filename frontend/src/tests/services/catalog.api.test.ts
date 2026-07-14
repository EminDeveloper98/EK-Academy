import { describe, expect, it, vi, afterEach } from 'vitest';

vi.mock('@/lib/api-client', () => ({
  api: {
    get: vi.fn(),
  },
}));

import { categoriesApi, languagesApi } from '@/api/catalog.api';
import { api } from '@/lib/api-client';

const mockGet = vi.mocked(api.get);

describe('catalogApi', () => {
  afterEach(() => {
    mockGet.mockReset();
  });

  it('fetches languages list', async () => {
    const languages = [{ id: 'ru', name: 'Русский', flag: '🇷🇺' }];
    mockGet.mockResolvedValueOnce({ data: { data: languages } });

    const result = await languagesApi.getAll();

    expect(mockGet).toHaveBeenCalledWith('/languages');
    expect(result).toEqual(languages);
  });

  it('fetches categories list', async () => {
    const categories = [{ id: '1', name: 'Math' }];
    mockGet.mockResolvedValueOnce({ data: { data: categories } });

    const result = await categoriesApi.getAll();

    expect(mockGet).toHaveBeenCalledWith('/categories');
    expect(result).toEqual(categories);
  });
});
