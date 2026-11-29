import { test, expect } from '@playwright/test';

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

test('hamburger mobile membuka dan menutup menu', async ({ page }) => {
  await page.goto('/');

  const open = page.getByRole('button', { name: 'Buka menu' });
  await expect(open).toBeVisible();
  await open.click();

  const menu = page.getByRole('navigation', { name: 'Menu mobile' });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('link', { name: 'About' })).toBeVisible();

  await page.getByRole('button', { name: 'Tutup menu' }).click();
  await expect(menu).toBeHidden();
});
