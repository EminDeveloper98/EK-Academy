import { test, expect } from '@playwright/test';

test('diagnose student registration', async ({ page }) => {
  let responseBody = '';
  page.on('response', async (response) => {
    if (response.url().includes('/auth/register')) {
      responseBody = await response.text();
      console.log('REGISTER_STATUS', response.status());
      console.log('REGISTER_BODY', responseBody);
    }
  });

  await page.goto('/register');
  await page.getByLabel('First name').fill('Debug');
  await page.getByLabel('Last name').fill('Student');
  await page.getByLabel('Email').fill(`debug-${Date.now()}@example.test`);
  await page.getByLabel('Password', { exact: true }).fill('TestPassword123!');
  await page.getByLabel('Confirm password').fill('TestPassword123!');
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.waitForTimeout(3000);
  console.log('FINAL_URL', page.url());
  console.log('ACCESS_TOKEN', await page.evaluate(() => localStorage.getItem('accessToken')));
  console.log('EK_AUTH', await page.evaluate(() => localStorage.getItem('ek-auth')));
  console.log('BODY_TEXT', await page.locator('body').innerText());
  expect(responseBody).not.toBe('');
});
