import { test, expect } from '@playwright/test';

test.describe('Starehe House - Home Page Smoke Tests', () => {
  test('renders home page with all key section headings and copy', async ({ page }) => {
    await page.goto('/');

    // Header Wordmark
    await expect(page.locator('header')).toContainText('starehe');
    await expect(page.locator('header')).toContainText('HOUSE · DIANI');

    // Hero Section
    await expect(page.getByRole('heading', { name: 'Somewhere you can just be.' })).toBeVisible();
    await expect(page.locator('body')).toContainText('A SLOWER RHYTHM. A DEEPER CONNECTION.');
    await expect(page.locator('body')).toContainText('DIANI BEACH, KENYA   04°16′ S  39°35′ E');

    // Booking Search Bar Fields
    await expect(page.getByRole('button', { name: /CHECK IN/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /CHECK OUT/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /GUESTS/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /I’M LOOKING FOR/i })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Find your stay' })).toBeVisible();

    // Welcome Intro Section
    await expect(page.getByRole('heading', { name: /Not just a place\.\s*A feeling you take with you\./i })).toBeVisible();
    await expect(page.locator('body')).toContainText('WELCOME TO STAREHE HOUSE');

    // Rooms Section
    await expect(page.getByRole('heading', { name: 'Your own little world.' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'The Ocean Suite' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'The Garden Retreat' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'The Pool Villa' })).toBeVisible();

    // Footer
    const footer = page.locator('footer');
    await expect(footer).toBeVisible();
    await expect(footer).toContainText('hello@starehehouse.com');
    await expect(footer).toContainText('+254 700 123 456');
    await expect(footer).toContainText('Thoughtfully hosted with GetStarehe');
  });

  test('Find your stay button navigates with expected query params', async ({ page }) => {
    await page.goto('/');
    const searchButton = page.getByRole('button', { name: 'Find your stay' });
    await searchButton.click();
    await page.waitForURL(/\/search\?.*checkIn=2026-11-20.*checkOut=2026-11-23/);
    expect(page.url()).toContain('checkIn=2026-11-20');
    expect(page.url()).toContain('checkOut=2026-11-23');
    expect(page.url()).toContain('adults=2');
    expect(page.url()).toContain('rooms=1');
  });
});
