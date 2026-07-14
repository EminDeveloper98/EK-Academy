import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TeacherCard } from '@/components/teachers/teacher-card';
import type { TeacherListItem } from '@/types';

const teacher: TeacherListItem = {
  id: '1',
  slug: 'ivan-ivanov',
  name: 'Ivan Ivanov',
  headline: 'Опытный преподаватель математики',
  rating: 4.8,
  reviewCount: 27,
  languages: [{ id: 'ru', name: 'Русский', code: 'ru', flag: '🇷🇺' }],
  categories: [],
  hourlyRate: 30,
  studentCount: 120,
  lessonCount: 200,
  experienceYears: 5,
  isFeatured: false,
  avatar: null,
};

describe('TeacherCard', () => {
  it('renders teacher information and link', () => {
    render(<TeacherCard teacher={teacher} />);

    expect(screen.getByRole('link')).toHaveAttribute('href', '/teachers/ivan-ivanov');
    expect(screen.getByText('Ivan Ivanov')).toBeInTheDocument();
    expect(screen.getByText(/Опытный преподаватель математики/i)).toBeInTheDocument();
    expect(screen.getByText('$30')).toBeInTheDocument();
    expect(screen.getByText(/120 учеников/i)).toBeInTheDocument();
    expect(screen.getByText(/Русский/i)).toBeInTheDocument();
  });
});
