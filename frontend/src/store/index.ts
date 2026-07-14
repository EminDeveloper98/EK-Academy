import { configureStore } from '@reduxjs/toolkit';
import authReducer, { AuthState } from '@/store/features/auth/authSlice';

const emptyAuthState: AuthState = {
  user: null,
  isAuthenticated: false,
};

const getPersistedAuthState = (): AuthState => {
  if (typeof window === 'undefined') {
    return emptyAuthState;
  }

  try {
    const raw = window.localStorage.getItem('ek-auth');
    if (!raw) {
      return emptyAuthState;
    }

    const parsed = JSON.parse(raw) as
      | Partial<AuthState>
      | { state?: Partial<AuthState> };

    // Support current persist shape and legacy nested `{ state: ... }` shape
    const authPayload =
      'state' in parsed && parsed.state ? parsed.state : (parsed as Partial<AuthState>);

    return {
      user: authPayload.user ?? null,
      isAuthenticated: Boolean(authPayload.isAuthenticated),
    };
  } catch {
    return emptyAuthState;
  }
};

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
  preloadedState: {
    auth: getPersistedAuthState(),
  },
});

if (typeof window !== 'undefined') {
  store.subscribe(() => {
    const { auth } = store.getState();
    window.localStorage.setItem(
      'ek-auth',
      JSON.stringify({
        user: auth.user,
        isAuthenticated: auth.isAuthenticated,
      }),
    );
  });
}

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
