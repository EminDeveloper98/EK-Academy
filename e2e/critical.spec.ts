import { test, expect } from '@playwright/test';

const uniqueEmail = () =>
  `student-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`;

test('public catalog is reachable and teacher discovery works', async ({ page }) => {
  await page.goto('/teachers');
  await expect(page).toHaveURL(/\/teachers/);
  await expect(page.getByRole('heading', { name: 'Find your ideal tutor' })).toBeVisible();
});

test('student can register, login, and reach the student workspace', async ({ page }) => {
  const email = uniqueEmail();

  await page.goto('/register');
  await page.getByLabel('First name').fill('Test');
  await page.getByLabel('Last name').fill('Student');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill('TestPassword123!');
  await page.getByLabel('Confirm password').fill('TestPassword123!');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/student/);
  await expect(page.getByRole('heading', { name: /Good to see you/i })).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/student/);
});

test('anonymous protected route redirects to login', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/login/);
});
