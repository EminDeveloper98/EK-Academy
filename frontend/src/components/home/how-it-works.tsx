'use client';

import { motion } from 'framer-motion';
import { Search, Video, TrendingUp } from 'lucide-react';

const steps = [
  {
    number: '1',
    icon: Search,
    title: 'Найдите репетитора',
    description:
      'Просмотрите каталог преподавателей, фильтруйте по языку, цене и рейтингу. Выберите идеального наставника.',
    color: 'bg-teal-500',
  },
  {
    number: '2',
    icon: Video,
    title: 'Начните обучение',
    description:
      'Забронируйте урок в удобное время. Проводите занятия онлайн в интерактивном формате один на один.',
    color: 'bg-brand-500',
  },
  {
    number: '3',
    icon: TrendingUp,
    title: 'Достигайте прогресса',
    description:
      'Отслеживайте свой прогресс каждую неделю. Регулярные занятия — ключ к свободному владению языком.',
    color: 'bg-gold-400',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Как работает EK Academy
        </h2>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              className="rich-card rounded-2xl p-8"
            >
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${step.color} text-sm font-bold text-white`}>
                {step.number}
              </div>
              <step.icon className="mt-6 h-8 w-8 text-slate-400" />
              <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-slate-500">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
