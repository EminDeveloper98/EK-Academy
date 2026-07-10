import { describe, expect, it } from 'vitest';
import { cn, formatPrice, formatDate, formatDateTime } from '@/lib/utils';

describe('utils', () => {
  describe('cn', () => {
    it('combines class names and ignores empty values', () => {
      expect(cn('btn', '', null, 'text-sm')).toBe('btn text-sm');
    });
  });

  describe('formatPrice', () => {
    it('formats a number as USD without decimals', () => {
      expect(formatPrice(1200)).toBe('$1,200');
    });
  });

  describe('formatDate', () => {
    it('formats a date string in ru-RU locale', () => {
      expect(formatDate('2026-07-08')).toBe('8 июля 2026 г.');
    });

    it('formats a Date object', () => {
      expect(formatDate(new Date('2026-07-08'))).toBe('8 июля 2026 г.');
    });
  });

  describe('formatDateTime', () => {
    it('formats a datetime string in ru-RU locale', () => {
      const result = formatDateTime('2026-07-08T12:30:00Z');
      expect(result).toMatch(/8.*\d{1,2}:\d{2}/);
    });
  });
});
