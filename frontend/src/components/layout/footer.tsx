import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

const footerSections = [
  {
    title: 'О нас',
    links: [
      { label: 'Как это работает', href: '/#how-it-works' },
      { label: 'Отзывы', href: '/#reviews' },
      { label: 'FAQ', href: '/#faq' },
    ],
  },
  {
    title: 'Для учеников',
    links: [
      { label: 'Найти репетитора', href: '/teachers' },
      { label: 'Регистрация', href: '/register' },
      { label: 'Войти', href: '/login' },
    ],
  },
  {
    title: 'Для преподавателей',
    links: [
      { label: 'Стать преподавателем', href: '/register?role=TEACHER' },
      { label: 'Кабинет преподавателя', href: '/teacher' },
    ],
  },
  {
    title: 'Поддержка',
    links: [
      { label: 'Связаться с нами', href: 'mailto:support@ekacademy.com' },
      { label: 'Политика конфиденциальности', href: '#' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold text-white">EK Academy</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Современная образовательная платформа для изучения языков с лучшими преподавателями
              мира.
            </p>
          </div>

          {footerSections.map((section) => (
            <div key={section.title}>
              <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-white">
                {section.title}
              </h4>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-400 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 sm:flex-row">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} EK Academy. Все права защищены.
          </p>
          <div className="flex gap-6 text-sm text-slate-500">
            <Link href="#" className="hover:text-white">
              Условия использования
            </Link>
            <Link href="#" className="hover:text-white">
              Конфиденциальность
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
