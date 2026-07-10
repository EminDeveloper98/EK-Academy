import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TeacherCard } from '@/components/teachers/teacher-card';

const teacher = {
  id: '1',
  slug: 'ivan-ivanov',
  name: 'Ivan Ivanov',
  headline: 'Опытный преподаватель математики',
  rating: 4.8,
  reviewCount: 27,
  languages: [{ id: 'ru', name: 'Русский', flag: '🇷🇺' }],
  hourlyRate: 30,
  studentCount: 120,
  avatar: '',
};

describe('TeacherCard', () => {
  it('renders teacher information and link', () => {
    render(<TeacherCard teacher={teacher as any} />);

    expect(screen.getByRole('link')).toHaveAttribute('href', '/teachers/ivan-ivanov');
    expect(screen.getByText('Ivan Ivanov')).toBeInTheDocument();
    expect(screen.getByText(/Опытный преподаватель математики/i)).toBeInTheDocument();
    expect(screen.getByText('$30')).toBeInTheDocument();
    expect(screen.getByText(/120 учеников/i)).toBeInTheDocument();
    expect(screen.getByText(/Русский/i)).toBeInTheDocument();
  });
});
