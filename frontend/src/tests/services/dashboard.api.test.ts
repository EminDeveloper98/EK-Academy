import { describe, expect, it, vi, afterEach } from 'vitest';

vi.mock('@/lib/api-client', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

import { api } from '@/lib/api-client';
import { studentApi, teacherApi, adminApi, bookingsApi, usersApi } from '@/api/dashboard.api';

const mockGet = vi.mocked(api.get);
const mockPost = vi.mocked(api.post);

describe('dashboardApi', () => {
  afterEach(() => {
    mockGet.mockReset();
    mockPost.mockReset();
  });

  it('fetches student dashboard data', async () => {
    const expected = { stats: {} };
    mockGet.mockResolvedValueOnce({ data: { data: expected } });

    const result = await studentApi.getDashboard();

    expect(mockGet).toHaveBeenCalledWith('/student/dashboard');
    expect(result).toEqual(expected);
  });

  it('fetches teacher dashboard data', async () => {
    const expected = { lessons: [] };
    mockGet.mockResolvedValueOnce({ data: { data: expected } });

    const result = await teacherApi.getDashboard();

    expect(mockGet).toHaveBeenCalledWith('/teacher/dashboard');
    expect(result).toEqual(expected);
  });

  it('fetches admin users', async () => {
    const expected = [{ id: '1' }];
    mockGet.mockResolvedValueOnce({ data: { data: expected } });

    const result = await adminApi.getUsers('ivan', 'TEACHER');

    expect(mockGet).toHaveBeenCalledWith('/admin/users', {
      params: { search: 'ivan', role: 'TEACHER', page: 1, limit: 20 },
    });
    expect(result).toEqual(expected);
  });

  it('creates booking with post request', async () => {
    const payload = {
      teacherId: '1',
      startTime: '2026-07-08T10:00:00Z',
      endTime: '2026-07-08T11:00:00Z',
    };
    const expected = { id: 'booking-1' };
    mockPost.mockResolvedValueOnce({ data: { data: expected } });

    const result = await bookingsApi.create(payload);

    expect(mockPost).toHaveBeenCalledWith('/bookings', payload);
    expect(result).toEqual(expected);
  });

  it('fetches user profile from API', async () => {
    const expected = { id: '1' };
    mockGet.mockResolvedValueOnce({ data: { data: expected } });

    const result = await usersApi.getProfile();

    expect(mockGet).toHaveBeenCalledWith('/users/profile');
    expect(result).toEqual(expected);
  });
});
