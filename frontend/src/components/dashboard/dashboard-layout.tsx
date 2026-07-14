'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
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
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  logoutAndClearAuth,
  selectAuthUser,
  selectIsAuthenticated,
} from '@/store/features/auth';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/layout/theme-toggle';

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
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:block">
        <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-6 dark:border-slate-800">
          <Link href="/" className="font-display text-lg font-bold">
            EK Academy
          </Link>
        </div>
        <nav className="space-y-1 p-4">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
                pathname === item.href
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-0 w-64 border-t border-slate-200 p-4 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {user.firstName} {user.lastName}
              </p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
            <button
              onClick={() => dispatch(logoutAndClearAuth())}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-slate-900 lg:px-8">
          <h1 className="text-lg font-semibold lg:hidden">EK Academy</h1>
          <div className="ml-auto flex items-center gap-3">
            <ThemeToggle />
            <Link href="/" className="text-sm text-slate-500 hover:text-brand-600">
              На сайт
            </Link>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
