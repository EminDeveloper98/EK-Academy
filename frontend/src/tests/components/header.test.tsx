import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from '@/components/layout/header';
import { useAuthStore } from '@/store/auth.store';
import { usePathname } from 'next/navigation';

vi.mock('@/components/layout/theme-toggle', () => ({
  ThemeToggle: () => <button>Theme</button>,
}));

vi.mock('@/store/auth.store', () => ({
  useAuthStore: vi.fn(),
}));

const useAuthStoreMock = vi.mocked(useAuthStore);
const usePathnameMock = vi.mocked(usePathname);

describe('Header', () => {
  beforeEach(() => {
    usePathnameMock.mockReturnValue('/teachers');
  });

  it('renders navigation links for anonymous users', () => {
    useAuthStoreMock.mockReturnValue({
      user: null,
      isAuthenticated: false,
      logout: vi.fn(),
    } as any);

    render(<Header />);

    expect(screen.getByText(/Найти репетитора/i)).toBeInTheDocument();
    expect(screen.getByText(/Стать преподавателем/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Войти/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Начать обучение/i })).toBeInTheDocument();
  });

  it('renders dashboard and logout for authenticated users', async () => {
    const logoutMock = vi.fn();
    useAuthStoreMock.mockReturnValue({
      user: { role: 'TEACHER' },
      isAuthenticated: true,
      logout: logoutMock,
    } as any);

    render(<Header />);

    expect(screen.getByRole('link', { name: /Кабинет/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Выйти/i })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Выйти/i }));
    expect(logoutMock).toHaveBeenCalled();
  });
});
