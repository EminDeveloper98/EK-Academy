'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { GraduationCap, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authApi } from '@/api/auth.api';
import { authenticate } from '@/store/features/auth';
import { useAppDispatch } from '@/store/hooks';
import { getErrorMessage } from '@/lib/api-client';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Minimum 8 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const redirect = searchParams.get('redirect') || '/';

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const mutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      dispatch(authenticate(data.user, data.accessToken, data.refreshToken));
      const dashboard =
        data.user.role === 'ADMIN'
          ? '/admin'
          : data.user.role === 'TEACHER'
            ? '/teacher'
            : '/student';
      router.push(redirect !== '/' ? redirect : dashboard);
    },
    onError: (error) => {
      setError('root', { message: getErrorMessage(error) });
    },
  });

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_480px]">
      <div className="surface-grid hidden flex-col justify-between border-r border-[var(--border)] p-10 lg:flex">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-bold">EK Academy</span>
        </Link>
        <div className="mx-auto max-w-lg">
          <p className="text-sm font-semibold text-brand-600">A better way to learn</p>
          <h2 className="mt-4 font-display text-5xl font-semibold leading-tight">
            Progress starts with the right conversation.
          </h2>
          <p className="mt-5 text-lg leading-8 text-slate-500">
            Sign in to continue lessons, manage bookings, and keep your learning on track.
          </p>
        </div>
        <p className="flex items-center gap-2 text-sm text-slate-500">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Secure account access
        </p>
      </div>

      <main className="flex items-center justify-center bg-[var(--card)] px-5 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-10 flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-bold">EK Academy</span>
          </Link>
          <p className="text-sm font-semibold text-brand-600">Welcome back</p>
          <h1 className="mt-2 font-display text-3xl font-semibold">Log in to your account</h1>
          <p className="mt-2 text-sm text-slate-500">Continue where you left off.</p>
          <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="mt-8 space-y-5">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                className="mt-2"
                {...register('email')}
              />
              {errors.email && (
                <p className="mt-1.5 text-sm text-[var(--danger)]">{errors.email.message}</p>
              )}
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                className="mt-2"
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-1.5 text-sm text-[var(--danger)]">{errors.password.message}</p>
              )}
            </div>
            {errors.root && (
              <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[var(--danger)] dark:border-red-900 dark:bg-red-950/30">
                {errors.root.message}
              </p>
            )}
            <Button type="submit" className="w-full" size="lg" disabled={mutation.isPending}>
              {mutation.isPending ? 'Signing in...' : 'Log in'}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            New to EK Academy?{' '}
            <Link
              href="/register"
              className="font-semibold text-brand-600 hover:underline dark:text-brand-300"
            >
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
