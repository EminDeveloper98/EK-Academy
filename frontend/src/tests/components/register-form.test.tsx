import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import RegisterForm from '@/app/(auth)/register/register-form';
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

const renderWithQueryClient = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
};

let registerMock = vi.fn();
let dispatchMock = vi.fn();

describe('RegisterForm', () => {
  const pushMock = vi.fn();

  beforeEach(() => {
    pushMock.mockReset();
    registerMock = vi.fn();
    vi.spyOn(authApi, 'register').mockImplementation(registerMock);
    dispatchMock = vi.fn();
    useAppDispatchMock.mockReturnValue(dispatchMock as unknown as AppDispatch);
    useRouterMock.mockReturnValue({
      push: pushMock,
      back: vi.fn(),
      forward: vi.fn(),
      refresh: vi.fn(),
      replace: vi.fn(),
      prefetch: vi.fn(),
    });
  });

  it('renders registration fields and submit button', () => {
    renderWithQueryClient(<RegisterForm />);

    expect(screen.getByLabelText(/First name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Confirm password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Create account/i })).toBeInTheDocument();
  });

  it('shows validation errors for missing fields', async () => {
    renderWithQueryClient(<RegisterForm />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Create account/i }));

    const nameErrors = await screen.findAllByText(/Minimum 2 characters/i);
    expect(nameErrors).toHaveLength(2);
    expect(await screen.findByText(/Enter a valid email/i)).toBeInTheDocument();
    expect(await screen.findByText(/Minimum 8 characters/i)).toBeInTheDocument();
  });

  it('shows password mismatch error', async () => {
    renderWithQueryClient(<RegisterForm />);

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/First name/i), 'Ivan');
    await user.type(screen.getByLabelText(/Last name/i), 'Ivanov');
    await user.type(screen.getByLabelText(/Email/i), 'ivan@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'password123');
    await user.type(screen.getByLabelText(/Confirm password/i), 'different');
    await user.click(screen.getByRole('button', { name: /Create account/i }));

    expect(await screen.findByText(/Passwords do not match/i)).toBeInTheDocument();
  });

  it('submits registration and sets auth on success', async () => {
    registerMock.mockResolvedValueOnce({
      user: { id: '1', role: 'STUDENT' },
      accessToken: 'token',
      refreshToken: 'refresh',
    });

    renderWithQueryClient(<RegisterForm />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/First name/i), 'Ivan');
    await user.type(screen.getByLabelText(/Last name/i), 'Ivanov');
    await user.type(screen.getByLabelText(/Email/i), 'ivan@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'password123');
    await user.type(screen.getByLabelText(/Confirm password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /Create account/i }));

    await waitFor(
      () => {
        expect(registerMock).toHaveBeenCalled();
        expect(dispatchMock).toHaveBeenCalled();
        expect(pushMock).toHaveBeenCalled();
      },
      { timeout: 3000 },
    );
  });

  it('renders server error on registration failure', async () => {
    registerMock.mockRejectedValueOnce(new Error('Registration failed'));

    renderWithQueryClient(<RegisterForm />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/First name/i), 'Ivan');
    await user.type(screen.getByLabelText(/Last name/i), 'Ivanov');
    await user.type(screen.getByLabelText(/Email/i), 'ivan@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'password123');
    await user.type(screen.getByLabelText(/Confirm password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /Create account/i }));

    expect(await screen.findByText(/Registration failed/i)).toBeInTheDocument();
  });
});
