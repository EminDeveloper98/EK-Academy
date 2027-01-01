'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { authApi } from '@/api/auth.api';
import { setAuthState, logoutState } from '@/store/features/auth/authSlice';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
          },
        },
      }),
  );

  useEffect(() => {
    void authApi
      .me()
      .then((user) => {
        store.dispatch(setAuthState({ user, isAuthenticated: true }));
      })
      .catch(() => {
        const accessToken = window.localStorage.getItem('accessToken');
        const authState = store.getState().auth;
        if (!accessToken && !authState.isAuthenticated) {
          store.dispatch(logoutState());
          window.localStorage.removeItem('ek-auth');
        }
      });
  }, []);

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </QueryClientProvider>
    </Provider>
  );
}
