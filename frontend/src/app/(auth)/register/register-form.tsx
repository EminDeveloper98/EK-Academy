'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authApi } from '@/api/auth.api';
import { authenticate } from '@/store/features/auth';
import { useAppDispatch } from '@/store/hooks';
import { getErrorMessage } from '@/lib/api-client';

const registerSchema = z
  .object({
    firstName: z.string().min(2, 'Минимум 2 символа'),
    lastName: z.string().min(2, 'Минимум 2 символа'),
    email: z.string().email('Введите корректный email'),
    password: z.string().min(8, 'Минимум 8 символов'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Пароли не совпадают',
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
    <div className="flex min-h-screen items-center justify-center bg-mesh px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-md">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-display text-2xl font-bold">EK Academy</span>
          </Link>
          <h1 className="mt-8 text-2xl font-bold text-slate-900 dark:text-white">
            {role === 'TEACHER' ? 'Регистрация преподавателя' : 'Создать аккаунт'}
          </h1>
          <p className="mt-2 text-slate-500">Начните свой путь в EK Academy</p>
        </div>

        <form
          onSubmit={handleSubmit((data) => mutation.mutate(data))}
          className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">Имя</Label>
              <Input id="firstName" className="mt-2" {...register('firstName')} />
              {errors.firstName && (
                <p className="mt-1 text-sm text-red-500">{errors.firstName.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="lastName">Фамилия</Label>
              <Input id="lastName" className="mt-2" {...register('lastName')} />
              {errors.lastName && (
                <p className="mt-1 text-sm text-red-500">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" className="mt-2" {...register('email')} />
            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
          </div>

          <div>
            <Label htmlFor="password">Пароль</Label>
            <Input id="password" type="password" className="mt-2" {...register('password')} />
            {errors.password && (
              <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="confirmPassword">Подтвердите пароль</Label>
            <Input
              id="confirmPassword"
              type="password"
              className="mt-2"
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-500">{errors.confirmPassword.message}</p>
            )}
          </div>

          {errors.root && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
              {errors.root.message}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={mutation.isPending}>
            {mutation.isPending ? 'Регистрация...' : 'Зарегистрироваться'}
          </Button>

          <p className="text-center text-sm text-slate-500">
            Уже есть аккаунт?{' '}
            <Link href="/login" className="font-medium text-brand-600 hover:underline">
              Войти
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
