import { test, expect } from '@playwright/test';
import { API_BASE, apiToken, createFeatured } from './helpers/api';

test.beforeEach(async ({ page }) => {
  const token = await apiToken(page);
  await page.request.post(`${API_BASE}/home/testing/reset`);
  await createFeatured(page.request, token, 'Gambar Uji', '/katalog', 5);
});

test('semua gambar di homepage berhasil dimuat', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');

  const broken = await page.locator('img').evaluateAll((images) =>
    images
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.src)
  );

  expect(broken).toEqual([]);
});
