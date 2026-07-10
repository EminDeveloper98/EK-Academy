import { describe, expect, it, beforeEach } from 'vitest';
import { useAuthStore } from '@/store/auth.store';

describe('auth store', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.getState().logout();
  });

  it('starts with unauthenticated state', () => {
    const state = useAuthStore.getState();

    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('sets auth state and saves tokens', () => {
    const authData = { id: '1', role: 'STUDENT' } as any;
    useAuthStore.getState().setAuth(authData, 'access-token', 'refresh-token');

    const state = useAuthStore.getState();

    expect(state.user).toEqual(authData);
    expect(state.isAuthenticated).toBe(true);
    expect(localStorage.getItem('accessToken')).toBe('access-token');
    expect(localStorage.getItem('refreshToken')).toBe('refresh-token');
  });

  it('clears auth state on logout', () => {
    const authData = { id: '1', role: 'TEACHER' } as any;
    useAuthStore.getState().setAuth(authData, 'access-token', 'refresh-token');
    useAuthStore.getState().logout();

    const state = useAuthStore.getState();

    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(localStorage.getItem('accessToken')).toBeNull();
    expect(localStorage.getItem('refreshToken')).toBeNull();
  });
});
