'use client';

import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'Как выбрать подходящего преподавателя?',
    answer:
      'Используйте фильтры по языку, цене и рейтингу. Читайте отзывы других учеников и просматривайте профили преподавателей, чтобы найти идеального наставника.',
  },
  {
    question: 'Как проходят онлайн-уроки?',
    answer:
      'Уроки проводятся в формате видеозвонка один на один. Вы можете забронировать удобное время в расписании преподавателя и общаться через встроенный чат.',
  },
  {
    question: 'Можно ли отменить урок?',
    answer:
      'Да, вы можете отменить урок в личном кабинете. Условия отмены зависят от политики конкретного преподавателя.',
  },
  {
    question: 'Как стать преподавателем на платформе?',
    answer:
      'Зарегистрируйтесь как преподаватель, заполните профиль и дождитесь подтверждения администратором. После одобрения ваш профиль появится в каталоге.',
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Частые вопросы
        </h2>

        <Accordion.Root type="single" collapsible className="mt-12 space-y-3">
          {faqs.map((faq, index) => (
            <Accordion.Item
              key={index}
              value={`item-${index}`}
              className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800"
            >
              <Accordion.Header>
                <Accordion.Trigger className="group flex w-full items-center justify-between px-6 py-5 text-left font-semibold text-slate-900 hover:bg-slate-50 dark:text-white dark:hover:bg-slate-900">
                  {faq.question}
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-data-[state=open]:rotate-180" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                <p className="px-6 pb-5 leading-relaxed text-slate-500">{faq.answer}</p>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}
