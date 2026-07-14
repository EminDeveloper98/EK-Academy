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

const loginSchema = z.object({
  email: z.string().email('Введите корректный email'),
  password: z.string().min(8, 'Минимум 8 символов'),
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
    <div className="flex min-h-screen items-center justify-center bg-mesh px-4 dark:bg-slate-950">
      <div className="w-full max-w-md">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-display text-2xl font-bold">EK Academy</span>
          </Link>
          <h1 className="mt-8 text-2xl font-bold text-slate-900 dark:text-white">Вход в аккаунт</h1>
          <p className="mt-2 text-slate-500">Добро пожаловать обратно</p>
        </div>

        <form
          onSubmit={handleSubmit((data) => mutation.mutate(data))}
          className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900"
        >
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

          {errors.root && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
              {errors.root.message}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={mutation.isPending}>
            {mutation.isPending ? 'Вход...' : 'Войти'}
          </Button>

          <p className="text-center text-sm text-slate-500">
            Нет аккаунта?{' '}
            <Link href="/register" className="font-medium text-brand-600 hover:underline">
              Зарегистрироваться
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
