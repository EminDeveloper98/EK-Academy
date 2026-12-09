'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { GraduationCap, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authApi } from '@/api/auth.api';
import { authenticate } from '@/store/features/auth';
import { useAppDispatch } from '@/store/hooks';
import { getErrorMessage } from '@/lib/api-client';

const registerSchema = z
  .object({
    firstName: z.string().min(2, 'Minimum 2 characters'),
    lastName: z.string().min(2, 'Minimum 2 characters'),
    email: z.string().email('Enter a valid email'),
    password: z.string().min(8, 'Minimum 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get('role') === 'TEACHER' ? 'TEACHER' : 'STUDENT';
  const dispatch = useAppDispatch();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: RegisterFormData) =>
      authApi.register({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        role,
      }),
    onSuccess: (data) => {
      dispatch(authenticate(data.user, data.accessToken, data.refreshToken));
      const dashboard = role === 'TEACHER' ? '/teacher' : '/student';
      router.push(dashboard);
    },
    onError: (error) => {
      setError('root', { message: getErrorMessage(error) });
    },
  });

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_520px]">
      <div className="surface-grid hidden flex-col justify-between border-r border-[var(--border)] p-10 lg:flex">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-bold">EK Academy</span>
        </Link>
        <div className="mx-auto max-w-lg">
          <p className="text-sm font-semibold text-brand-600">
            {role === 'TEACHER' ? 'Teach with confidence' : 'Build real language skills'}
          </p>
          <h2 className="mt-4 font-display text-5xl font-semibold leading-tight">
            Your next step begins here.
          </h2>
          <div className="mt-7 space-y-3 text-slate-600 dark:text-slate-300">
            {(role === 'TEACHER'
              ? [
                  'Create a professional profile',
                  'Set your schedule and availability',
                  'Meet motivated students',
                ]
              : [
                  'Find a tutor for your goals',
                  'Choose a schedule that works',
                  'Track your lesson progress',
                ]
            ).map((item) => (
              <p key={item} className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  <Check className="h-3.5 w-3.5" />
                </span>
                {item}
              </p>
            ))}
          </div>
        </div>
        <p className="text-sm text-slate-500">Secure registration · Role-based workspace</p>
      </div>

      <main className="flex items-center justify-center bg-[var(--card)] px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-bold">EK Academy</span>
          </Link>
          <p className="text-sm font-semibold text-brand-600">Create your account</p>
          <h1 className="mt-2 font-display text-3xl font-semibold">
            {role === 'TEACHER' ? 'Join as a tutor' : 'Join EK Academy'}
          </h1>
          <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="mt-7 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="firstName">First name</Label>
                <Input
                  id="firstName"
                  autoComplete="given-name"
                  className="mt-2"
                  {...register('firstName')}
                />
                {errors.firstName && (
                  <p className="mt-1.5 text-sm text-[var(--danger)]">{errors.firstName.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="lastName">Last name</Label>
                <Input
                  id="lastName"
                  autoComplete="family-name"
                  className="mt-2"
                  {...register('lastName')}
                />
                {errors.lastName && (
                  <p className="mt-1.5 text-sm text-[var(--danger)]">{errors.lastName.message}</p>
                )}
              </div>
            </div>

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
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                className="mt-2"
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-1.5 text-sm text-[var(--danger)]">{errors.password.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                className="mt-2"
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <p className="mt-1.5 text-sm text-[var(--danger)]">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {errors.root && (
              <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[var(--danger)] dark:border-red-900 dark:bg-red-950/30">
                {errors.root.message}
              </p>
            )}

            <Button type="submit" className="w-full" size="lg" disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating account...' : 'Create account'}
            </Button>
          </form>
          <p className="mt-5 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-semibold text-brand-600 hover:underline dark:text-brand-300"
            >
              Log in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
