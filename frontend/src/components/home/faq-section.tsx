'use client';

import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'Как выбрать подходящего преподавателя?',
    answer:
      'Сравните профили преподавателей, их языки, опыт, рейтинги, отзывы и почасовую оплату, прежде чем выбрать занятие.',
  },
  {
    question: 'Как проходят онлайн-уроки?',
    answer:
      'Уроки проводятся в формате видеозвонка один на один в соответствии с расписанием, опубликованным преподавателем.',
  },
  {
    question: 'Можно ли отменить или перенести урок?',
    answer:
      'Доступные варианты отмены и переноса управляются через систему бронирования и проведения уроков на платформе.',
  },
  {
    question: 'Как стать преподавателем на платформе?',
    answer:
      'Создайте аккаунт преподавателя, заполните публичный профиль и дождитесь одобрения администратора, чтобы появиться на платформе.',
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold text-brand-600 dark:text-brand-300">
            Вопросы и ответы
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
            Часто задаваемые вопросы
          </h2>
        </div>

        <Accordion.Root type="single" collapsible className="mt-9 space-y-2">
          {faqs.map((faq, index) => (
            <Accordion.Item
              key={faq.question}
              value={`item-${index}`}
              className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]"
            >
              <Accordion.Header>
                <Accordion.Trigger className="group flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold sm:text-base">
                  {faq.question}
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-data-[state=open]:rotate-180" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                <p className="px-5 pb-5 text-sm leading-7 text-slate-500">{faq.answer}</p>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}
