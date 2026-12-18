import type { User } from '@/types';
import { setAuthState, logoutState } from './authSlice';
import type { AppDispatch } from '@/store';
import { api } from '@/lib/api-client';

export const authenticate = (user: User, accessToken: string) => (dispatch: AppDispatch) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('accessToken', accessToken);
  }

  dispatch(setAuthState({ user, isAuthenticated: true }));
};

export const logoutAndClearAuth = () => (dispatch: AppDispatch) => {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('accessToken');
  }

  dispatch(logoutState());
  void api.post('/auth/logout').catch(() => {
    // Local logout remains authoritative when the server is unavailable.
  });
};
