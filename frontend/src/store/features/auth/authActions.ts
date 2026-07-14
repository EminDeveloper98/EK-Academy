import type { User } from '@/types';
import { setAuthState, logoutState } from './authSlice';
import type { AppDispatch } from '@/store';

export const authenticate =
  (user: User, accessToken: string, refreshToken: string) => (dispatch: AppDispatch) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('accessToken', accessToken);
      window.localStorage.setItem('refreshToken', refreshToken);
    }

    dispatch(setAuthState({ user, isAuthenticated: true }));
  };

export const logoutAndClearAuth = () => (dispatch: AppDispatch) => {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('accessToken');
    window.localStorage.removeItem('refreshToken');
  }

  dispatch(logoutState());
};
