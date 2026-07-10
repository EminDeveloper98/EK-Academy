import React from 'react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

// Use vi.hoisted to declare variables available to vi.mock factories
const { setAuthMock, useRouterMock } = vi.hoisted(() => {
  return {
    setAuthMock: vi.fn(),
    useRouterMock: vi.fn(),
  };
});

// Mock auth store
vi.mock('@/store/auth.store', () => ({
  useAuthStore: vi.fn((selector: any) => {
    return selector({ setAuth: setAuthMock });
  }),
}));

// Override the next/navigation mock with our custom one
vi.mock('next/navigation', async () => {
  const actual = await vi.importActual<any>('next/navigation');
  return {
    __esModule: true,
    ...actual,
    useRouter: useRouterMock,
    useSearchParams: vi.fn(() => new URLSearchParams()),
    usePathname: vi.fn(() => '/'),
  };
});

// Mock useMutation from React Query to ensure mutationFn and onSuccess/onError are executed reliably
vi.mock('@tanstack/react-query', async () => {
  const actual = await vi.importActual<any>('@tanstack/react-query');
  return {
    ...actual,
    useMutation: (options: any) => {
      return {
        mutate: (variables: any) => {
          // Execute synchronously to ensure state updates before test assertions
          try {
            const result = options.mutationFn(variables);
            // For resolved promises, execute callback immediately in microtask
            if (result && typeof result.then === 'function') {
              result
                .then((data: any) => {
                  if (options.onSuccess) {
                    options.onSuccess(data);
                  }
                })
                .catch((err: any) => {
                  if (options.onError) {
                    options.onError(err);
                  }
                });
            } else {
              // Sync result
              if (options.onSuccess) options.onSuccess(result);
            }
          } catch (err) {
            if (options.onError) options.onError(err);
          }
        },
        mutateAsync: async (variables: any) => {
          const result = await options.mutationFn(variables);
          if (options.onSuccess) options.onSuccess(result);
          return result;
        },
        isLoading: false,
        isPending: false,
      };
    },
  };
});
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import LoginForm from '@/app/(auth)/login/login-form';
import { authApi } from '@/api/auth.api';

let loginMock: any;

const renderWithQueryClient = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
};

describe('LoginForm', () => {
  beforeEach(() => {
    loginMock = vi.fn();
    (authApi as any).login = loginMock;
    setAuthMock.mockReset();
    useRouterMock.mockReset();
    useRouterMock.mockReturnValue({ push: vi.fn() });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the login form with fields and submit button', () => {
    renderWithQueryClient(<LoginForm />);

    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Пароль/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Войти/i })).toBeInTheDocument();
  });

  it('shows validation errors for empty fields', async () => {
    renderWithQueryClient(<LoginForm />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Войти/i }));

    expect(await screen.findByText(/Введите корректный email/i)).toBeInTheDocument();
    expect(await screen.findByText(/Минимум 8 символов/i)).toBeInTheDocument();
  });

  it('submits form and calls login API on success', async () => {
    const pushMock = useRouterMock().push;
    loginMock.mockResolvedValueOnce({
      user: { id: '1', role: 'STUDENT' },
      accessToken: 'token',
      refreshToken: 'refresh',
    });

    renderWithQueryClient(<LoginForm />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/Email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/Пароль/i), 'password123');

    await user.click(screen.getByRole('button', { name: /Войти/i }));

    await waitFor(
      () => {
        expect(loginMock).toHaveBeenCalled();
        expect(setAuthMock).toHaveBeenCalledWith({ id: '1', role: 'STUDENT' }, 'token', 'refresh');
        expect(pushMock).toHaveBeenCalled();
      },
      { timeout: 3000 },
    );
  });

  it('renders server error when login API rejects', async () => {
    loginMock.mockRejectedValueOnce(new Error('Invalid credentials'));

    renderWithQueryClient(<LoginForm />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/Email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/Пароль/i), 'password123');
    await user.click(screen.getByRole('button', { name: /Войти/i }));

    expect(await screen.findByText(/Invalid credentials|Network Error/i)).toBeInTheDocument();
  });
});
