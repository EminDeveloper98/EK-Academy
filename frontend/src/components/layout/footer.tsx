import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

const sections = [
  {
    title: 'Platform',
    links: [
      { label: 'How it works', href: '/#how-it-works' },
      { label: 'Find a tutor', href: '/teachers' },
      { label: 'Student registration', href: '/register' },
    ],
  },
  {
    title: 'Tutors',
    links: [
      { label: 'Become a tutor', href: '/register?role=TEACHER' },
      { label: 'Tutor dashboard', href: '/teacher' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Frequently asked questions', href: '/#faq' },
      { label: 'Contact support', href: 'mailto:support@ekacademy.com' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold text-white">EK Academy</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
              A modern marketplace for personal online language learning.
            </p>
          </div>
          {sections.map((section) => (
            <div key={section.title}>
              <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                {section.title}
              </h4>
              <ul className="mt-4 space-y-3">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-300 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} EK Academy. All rights reserved.</p>
          <p>Language learning, made personal.</p>
        </div>
      </div>
    </footer>
  );
}
