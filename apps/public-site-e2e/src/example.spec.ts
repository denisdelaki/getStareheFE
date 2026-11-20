import { test, expect } from '@playwright/test';

test('renders public shell', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'GetStarehe' })).toBeVisible();
});
