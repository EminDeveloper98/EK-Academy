import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'npm run dev --workspace=@ek-academy/backend',
      url: 'http://127.0.0.1:3001/api/v1/health',
      reuseExistingServer: true,
      timeout: 120_000,
      env: {
        DATABASE_URL: 'postgresql://ek_test:ek_test_password@127.0.0.1:54329/ek_academy_test',
        JWT_SECRET: 'e2e-access-secret-at-least-32-characters',
        JWT_REFRESH_SECRET: 'e2e-refresh-secret-different-at-least-32',
        JWT_EXPIRES_IN: '15m',
        JWT_REFRESH_EXPIRES_IN: '7d',
        FRONTEND_URL: 'http://127.0.0.1:3000',
        PORT: '3001',
        NODE_ENV: 'test',
      },
    },
    {
      command: 'npm run dev --workspace=@ek-academy/frontend',
      url: 'http://127.0.0.1:3000',
      reuseExistingServer: true,
      timeout: 120_000,
      env: {
        NEXT_PUBLIC_API_URL: 'http://127.0.0.1:3001/api/v1',
      },
    },
  ],
});
