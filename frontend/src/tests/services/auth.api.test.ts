import { describe, expect, it, vi, afterEach } from 'vitest';

vi.mock('@/lib/api-client', () => ({
  api: {
    post: vi.fn(),
  },
}));

import { authApi } from '@/api/auth.api';
import { api } from '@/lib/api-client';

const mockPost = vi.mocked(api.post);

describe('authApi', () => {
  afterEach(() => {
    mockPost.mockReset();
  });

  it('calls /auth/register and returns data', async () => {
    const payload = {
      email: 'test@example.com',
      password: 'password',
      firstName: 'Ivan',
      lastName: 'Ivanov',
      role: 'STUDENT' as const,
    };
    mockPost.mockResolvedValueOnce({
      data: { data: { user: { id: '1' }, accessToken: 'token', refreshToken: 'refresh' } },
    });

    const result = await authApi.register(payload);

    expect(mockPost).toHaveBeenCalledWith('/auth/register', payload);
    expect(result).toEqual({ user: { id: '1' }, accessToken: 'token', refreshToken: 'refresh' });
  });

  it('calls /auth/login and returns data', async () => {
    const payload = { email: 'test@example.com', password: 'password' };
    mockPost.mockResolvedValueOnce({
      data: { data: { user: { id: '2' }, accessToken: 'token2', refreshToken: 'refresh2' } },
    });

    const result = await authApi.login(payload);

    expect(mockPost).toHaveBeenCalledWith('/auth/login', payload);
    expect(result).toEqual({ user: { id: '2' }, accessToken: 'token2', refreshToken: 'refresh2' });
  });

  it('calls /auth/logout and returns server message', async () => {
    mockPost.mockResolvedValueOnce({ data: { data: { message: 'Logged out' } } });

    const result = await authApi.logout();

    expect(mockPost).toHaveBeenCalledWith('/auth/logout');
    expect(result).toEqual({ message: 'Logged out' });
  });
});
