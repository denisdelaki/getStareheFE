import { test, expect } from '@playwright/test';

test('renders admin navigation', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Dashboard' })).toBeVisible();
});
