import { describe, expect, it, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/store/features/auth/authSlice';
import {
  authenticate,
  logoutAndClearAuth,
  selectAuthUser,
  selectIsAuthenticated,
  setUser,
} from '@/store/features/auth';
import type { User } from '@/types';

const mockUser: User = {
  id: '1',
  email: 'student@example.com',
  firstName: 'Ivan',
  lastName: 'Ivanov',
  role: 'STUDENT',
  avatar: null,
};

function createAuthStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
    },
  });
}

describe('auth slice', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts with unauthenticated state', () => {
    const store = createAuthStore();
    const state = store.getState();

    expect(selectAuthUser(state)).toBeNull();
    expect(selectIsAuthenticated(state)).toBe(false);
  });

  it('sets auth state and saves tokens', () => {
    const store = createAuthStore();

    store.dispatch(authenticate(mockUser, 'access-token', 'refresh-token'));

    const state = store.getState();

    expect(selectAuthUser(state)).toEqual(mockUser);
    expect(selectIsAuthenticated(state)).toBe(true);
    expect(localStorage.getItem('accessToken')).toBe('access-token');
    expect(localStorage.getItem('refreshToken')).toBe('refresh-token');
  });

  it('clears auth state on logout', () => {
    const store = createAuthStore();
    const teacher: User = { ...mockUser, id: '2', role: 'TEACHER' };

    store.dispatch(authenticate(teacher, 'access-token', 'refresh-token'));
    store.dispatch(logoutAndClearAuth());

    const state = store.getState();

    expect(selectAuthUser(state)).toBeNull();
    expect(selectIsAuthenticated(state)).toBe(false);
    expect(localStorage.getItem('accessToken')).toBeNull();
    expect(localStorage.getItem('refreshToken')).toBeNull();
  });

  it('updates user via setUser', () => {
    const store = createAuthStore();
    const updatedUser: User = { ...mockUser, firstName: 'Petr' };

    store.dispatch(authenticate(mockUser, 'access-token', 'refresh-token'));
    store.dispatch(setUser(updatedUser));

    expect(selectAuthUser(store.getState())).toEqual(updatedUser);
    expect(selectIsAuthenticated(store.getState())).toBe(true);
  });
});
