'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  User,
  Calendar,
  Heart,
  MessageSquare,
  Star,
  Settings,
  Users,
  DollarSign,
  GraduationCap,
  LogOut,
  Shield,
  Menu,
  ExternalLink,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { logoutAndClearAuth, selectAuthUser, selectIsAuthenticated } from '@/store/features/auth';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Button } from '@/components/ui/button';

type DashboardRole = 'STUDENT' | 'TEACHER' | 'ADMIN';

const navItems: Record<DashboardRole, { href: string; label: string; icon: React.ElementType }[]> =
  {
    STUDENT: [
      { href: '/student', label: 'Обзор', icon: LayoutDashboard },
      { href: '/student/lessons', label: 'Уроки', icon: Calendar },
      { href: '/student/favorites', label: 'Избранное', icon: Heart },
      { href: '/student/messages', label: 'Сообщения', icon: MessageSquare },
      { href: '/student/reviews', label: 'Отзывы', icon: Star },
      { href: '/student/settings', label: 'Настройки', icon: Settings },
    ],
    TEACHER: [
      { href: '/teacher', label: 'Обзор', icon: LayoutDashboard },
      { href: '/teacher/profile', label: 'Профиль', icon: User },
      { href: '/teacher/schedule', label: 'Расписание', icon: Calendar },
      { href: '/teacher/lessons', label: 'Уроки', icon: GraduationCap },
      { href: '/teacher/students', label: 'Ученики', icon: Users },
      { href: '/teacher/finance', label: 'Финансы', icon: DollarSign },
      { href: '/teacher/messages', label: 'Сообщения', icon: MessageSquare },
      { href: '/teacher/settings', label: 'Настройки', icon: Settings },
    ],
    ADMIN: [
      { href: '/admin', label: 'Обзор', icon: LayoutDashboard },
      { href: '/admin/users', label: 'Пользователи', icon: Users },
      { href: '/admin/teachers', label: 'Преподаватели', icon: GraduationCap },
      { href: '/admin/reviews', label: 'Отзывы', icon: Star },
      { href: '/admin/settings', label: 'Настройки', icon: Shield },
    ],
  };

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: DashboardRole;
}

export function DashboardLayout({ children, role }: DashboardLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = navItems[role];

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (user && user.role !== role) {
      const redirect =
        user.role === 'ADMIN' ? '/admin' : user.role === 'TEACHER' ? '/teacher' : '/student';
      router.push(redirect);
    }
  }, [isAuthenticated, user, role, router]);

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  const sidebar = (
    <>
      <div className="flex h-16 items-center px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            <GraduationCap className="h-4 w-4" />
          </div>
          <span className="font-display text-lg font-bold">EK Academy</span>
        </Link>
      </div>
      <nav className="mt-3 flex-1 space-y-1 px-3" aria-label="Dashboard navigation">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                active
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white',
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-[var(--border)] p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {user.firstName.charAt(0)}
            {user.lastName.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {user.firstName} {user.lastName}
            </p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
          <button
            onClick={() => dispatch(logoutAndClearAuth())}
            className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-[var(--border)] bg-[var(--card)] lg:flex">
        {sidebar}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-slate-950/40"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[280px] flex-col border-r border-[var(--border)] bg-[var(--card)]">
            {sidebar}
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[color:var(--background)]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <span className="font-display text-lg font-bold">EK Academy</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/"
              className="flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <span className="hidden sm:inline">На сайт</span>
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
