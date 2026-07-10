import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import RegisterForm from '@/app/(auth)/register/register-form';
import { authApi } from '@/api/auth.api';
import * as authStoreModule from '@/store/auth.store';
import * as navigation from 'next/navigation';

const renderWithQueryClient = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
};

let registerMock: any;
const useAuthStoreMock = vi.spyOn(authStoreModule, 'useAuthStore');
const useRouterMock = vi.spyOn(navigation, 'useRouter');

describe('RegisterForm', () => {
  const setAuthMock = vi.fn();
  const pushMock = vi.fn();

  beforeEach(() => {
    setAuthMock.mockReset();
    pushMock.mockReset();
    registerMock = vi.fn();
    // replace the authApi.register implementation to avoid real network calls
    (authApi as any).register = registerMock;
    useAuthStoreMock.mockImplementation((selector: any) => selector({ setAuth: setAuthMock }));
    useRouterMock.mockReturnValue({ push: pushMock } as any);
  });

  it('renders registration fields and submit button', () => {
    renderWithQueryClient(<RegisterForm />);

    expect(screen.getByLabelText(/Имя/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Фамилия/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Пароль$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Подтвердите пароль/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Зарегистрироваться/i })).toBeInTheDocument();
  });

  it('shows validation errors for missing fields', async () => {
    renderWithQueryClient(<RegisterForm />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Зарегистрироваться/i }));

    const nameErrors = await screen.findAllByText(/Минимум 2 символа/i);
    expect(nameErrors).toHaveLength(2);
    expect(await screen.findByText(/Введите корректный email/i)).toBeInTheDocument();
    expect(await screen.findByText(/Минимум 8 символов/i)).toBeInTheDocument();
  });

  it('shows password mismatch error', async () => {
    renderWithQueryClient(<RegisterForm />);

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/Имя/i), 'Ivan');
    await user.type(screen.getByLabelText(/Фамилия/i), 'Ivanov');
    await user.type(screen.getByLabelText(/Email/i), 'ivan@example.com');
    await user.type(screen.getByLabelText(/^Пароль$/i), 'password123');
    await user.type(screen.getByLabelText(/Подтвердите пароль/i), 'different');
    await user.click(screen.getByRole('button', { name: /Зарегистрироваться/i }));

    expect(await screen.findByText(/Пароли не совпадают/i)).toBeInTheDocument();
  });

  it('submits registration and sets auth on success', async () => {
    registerMock.mockResolvedValueOnce({
      user: { id: '1', role: 'STUDENT' },
      accessToken: 'token',
      refreshToken: 'refresh',
    });

    // debug: ensure our mock is installed
    // eslint-disable-next-line no-console
    console.log(
      'DEBUG registerMock present:',
      typeof registerMock,
      !!(registerMock && (registerMock as any)._isMockFunction),
    );

    renderWithQueryClient(<RegisterForm />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/Имя/i), 'Ivan');
    await user.type(screen.getByLabelText(/Фамилия/i), 'Ivanov');
    await user.type(screen.getByLabelText(/Email/i), 'ivan@example.com');
    await user.type(screen.getByLabelText(/^Пароль$/i), 'password123');
    await user.type(screen.getByLabelText(/Подтвердите пароль/i), 'password123');
    await user.click(screen.getByRole('button', { name: /Зарегистрироваться/i }));

    // debug: report mock calls immediately after click
    // eslint-disable-next-line no-console
    console.log('DEBUG registerMock.calls after click:', registerMock.mock.calls.length);

    await waitFor(
      () => {
        expect(registerMock).toHaveBeenCalled();
        expect(setAuthMock).toHaveBeenCalled();
        expect(pushMock).toHaveBeenCalled();
      },
      { timeout: 3000 },
    );
  });

  it('renders server error on registration failure', async () => {
    registerMock.mockRejectedValueOnce(new Error('Registration failed'));

    renderWithQueryClient(<RegisterForm />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/Имя/i), 'Ivan');
    await user.type(screen.getByLabelText(/Фамилия/i), 'Ivanov');
    await user.type(screen.getByLabelText(/Email/i), 'ivan@example.com');
    await user.type(screen.getByLabelText(/^Пароль$/i), 'password123');
    await user.type(screen.getByLabelText(/Подтвердите пароль/i), 'password123');
    await user.click(screen.getByRole('button', { name: /Зарегистрироваться/i }));

    expect(await screen.findByText(/Registration failed/i)).toBeInTheDocument();
  });
});
