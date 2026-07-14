import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from '@/components/layout/header';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { AppDispatch, RootState } from '@/store';
import { usePathname } from 'next/navigation';

vi.mock('@/components/layout/theme-toggle', () => ({
  ThemeToggle: () => <button>Theme</button>,
}));

vi.mock('@/store/hooks', () => ({
  useAppDispatch: vi.fn(),
  useAppSelector: vi.fn(),
}));

const useAppDispatchMock = vi.mocked(useAppDispatch);
const useAppSelectorMock = vi.mocked(useAppSelector);
const usePathnameMock = vi.mocked(usePathname);

function mockAuthState(auth: RootState['auth']) {
  useAppSelectorMock.mockImplementation((selector) => selector({ auth } as RootState));
}

describe('Header', () => {
  beforeEach(() => {
    usePathnameMock.mockReturnValue('/teachers');
  });

  it('renders navigation links for anonymous users', () => {
    mockAuthState({ user: null, isAuthenticated: false });
    useAppDispatchMock.mockReturnValue(vi.fn() as unknown as AppDispatch);

    render(<Header />);

    expect(screen.getByText(/Найти репетитора/i)).toBeInTheDocument();
    expect(screen.getByText(/Стать преподавателем/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Войти/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Начать обучение/i })).toBeInTheDocument();
  });

  it('renders dashboard and logout for authenticated users', async () => {
    const dispatchMock = vi.fn();
    mockAuthState({
      user: {
        id: '1',
        email: 'teacher@example.com',
        firstName: 'Anna',
        lastName: 'Petrova',
        role: 'TEACHER',
        avatar: null,
      },
      isAuthenticated: true,
    });
    useAppDispatchMock.mockReturnValue(dispatchMock as unknown as AppDispatch);

    render(<Header />);

    expect(screen.getByRole('link', { name: /Кабинет/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Выйти/i })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Выйти/i }));
    expect(dispatchMock).toHaveBeenCalled();
  });
});
