import { test, expect } from '@playwright/test';

test('renders member shell', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Member Portal' }),
  ).toBeVisible();
});
