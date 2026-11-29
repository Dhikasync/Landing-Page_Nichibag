import { test, expect } from '@playwright/test';
import { API_BASE, apiToken, createFeatured } from './helpers/api';

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

test.beforeEach(async ({ page }) => {
  const token = await apiToken(page);
  await page.request.post(`${API_BASE}/home/testing/reset`);
  await createFeatured(page.request, token, 'Produk A', '/katalog', 5);
  await createFeatured(page.request, token, 'Produk B', '/katalog', 6);
});

test('layout mobile tidak overflow dan tap target cukup besar', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForTimeout(2500);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(overflow).toBe(false);

  const cards = page
    .locator('section')
    .filter({ hasText: 'Produk Terlaris' })
    .locator('ul > li');
  const first = await cards.nth(0).boundingBox();
  const second = await cards.nth(1).boundingBox();
  expect(first).not.toBeNull();
  expect(second).not.toBeNull();
  expect(Math.abs(first!.x - second!.x)).toBeLessThan(2);
  expect(second!.y).toBeGreaterThan(first!.y);

  await page.getByRole('button', { name: 'Buka menu' }).click();
  const menu = page.getByRole('navigation', { name: 'Menu mobile' });
  const heights = await menu.getByRole('link').evaluateAll((links) =>
    links.map((link) => Math.round(link.getBoundingClientRect().height))
  );
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);

  await page.screenshot({ path: 'mobile-home-final.png', fullPage: true });
});
