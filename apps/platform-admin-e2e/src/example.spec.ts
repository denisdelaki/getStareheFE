import { test, expect } from '@playwright/test';

test('renders platform navigation', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Tenants' })).toBeVisible();
});
