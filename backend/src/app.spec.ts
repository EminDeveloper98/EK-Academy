import { describe, it, expect } from 'vitest';
import { AppController } from './app.controller';

describe('AppController', () => {
  it('returns a healthy application status', () => {
    const health = new AppController().getHealth();

    expect(health.status).toBe('ok');
    expect(health.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});
