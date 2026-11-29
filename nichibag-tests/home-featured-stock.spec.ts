import { test, expect } from '@playwright/test';
import { API_BASE, apiToken, createFeatured } from './helpers/api';

test.beforeEach(async ({ page }) => {
  const token = await apiToken(page);
  await page.request.post(`${API_BASE}/home/testing/reset`);
  await createFeatured(page.request, token, 'Stok Uji', '/katalog', 24);
});

test('kartu Produk Terlaris menampilkan stok', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Stok: 24 pcs').first()).toBeVisible({
    timeout: 30000,
  });
});
