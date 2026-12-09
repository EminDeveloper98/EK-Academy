import React from 'react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import LoginForm from '@/app/(auth)/login/login-form';
import { authApi } from '@/api/auth.api';
import type { AppDispatch } from '@/store';

const { useRouterMock, useAppDispatchMock } = vi.hoisted(() => ({
  useRouterMock: vi.fn(),
  useAppDispatchMock: vi.fn(),
}));

vi.mock('@/store/hooks', () => ({
  useAppDispatch: useAppDispatchMock,
}));

vi.mock('next/navigation', () => ({
  useRouter: useRouterMock,
  useSearchParams: vi.fn(() => new URLSearchParams()),
  usePathname: vi.fn(() => '/'),
}));

vi.mock('@tanstack/react-query', async () => {
  const actual =
    await vi.importActual<typeof import('@tanstack/react-query')>('@tanstack/react-query');

  return {
    ...actual,
    useMutation: <TData, TError, TVariables>(options: {
      mutationFn: (variables: TVariables) => Promise<TData> | TData;
      onSuccess?: (data: TData) => void;
      onError?: (error: TError) => void;
    }) => ({
      mutate: (variables: TVariables) => {
        try {
          const result = options.mutationFn(variables);
          if (result && typeof (result as Promise<TData>).then === 'function') {
            (result as Promise<TData>)
              .then((data) => {
                options.onSuccess?.(data);
              })
              .catch((err: TError) => {
                options.onError?.(err);
              });
          } else {
            options.onSuccess?.(result as TData);
          }
        } catch (err) {
          options.onError?.(err as TError);
        }
      },
      mutateAsync: async (variables: TVariables) => {
        const result = await options.mutationFn(variables);
        options.onSuccess?.(result);
        return result;
      },
      isLoading: false,
      isPending: false,
    }),
  };
});

let loginMock = vi.fn();
let dispatchMock = vi.fn();

const renderWithQueryClient = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
};

describe('LoginForm', () => {
  beforeEach(() => {
    loginMock = vi.fn();
    vi.spyOn(authApi, 'login').mockImplementation(loginMock);
    dispatchMock = vi.fn();
    useAppDispatchMock.mockReturnValue(dispatchMock as unknown as AppDispatch);
    useRouterMock.mockReset();
    useRouterMock.mockReturnValue({ push: vi.fn() });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the login form with fields and submit button', () => {
    renderWithQueryClient(<LoginForm />);

    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Log in/i })).toBeInTheDocument();
  });

  it('shows validation errors for empty fields', async () => {
    renderWithQueryClient(<LoginForm />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Log in/i }));

    expect(await screen.findByText(/Enter a valid email/i)).toBeInTheDocument();
    expect(await screen.findByText(/Minimum 8 characters/i)).toBeInTheDocument();
  });

  it('submits form and calls login API on success', async () => {
    const pushMock = vi.fn();
    useRouterMock.mockReturnValue({ push: pushMock });
    loginMock.mockResolvedValueOnce({
      user: { id: '1', role: 'STUDENT' },
      accessToken: 'token',
      refreshToken: 'refresh',
    });

    renderWithQueryClient(<LoginForm />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/Email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/Password/i), 'password123');

    await user.click(screen.getByRole('button', { name: /Log in/i }));

    await waitFor(
      () => {
        expect(loginMock).toHaveBeenCalled();
        expect(dispatchMock).toHaveBeenCalled();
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
    await user.type(screen.getByLabelText(/Password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /Log in/i }));

    expect(await screen.findByText(/Invalid credentials|Network Error/i)).toBeInTheDocument();
  });
});
