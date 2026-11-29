import { test, expect } from '@playwright/test';
import { API_BASE, apiToken, createFeatured, createProduct } from './helpers/api';

const NAMA = 'Produk Hapus Uji';

test.beforeEach(async ({ page }) => {
  const token = await apiToken(page);
  await page.request.post(`${API_BASE}/products/testing/reset`);
  await page.request.post(`${API_BASE}/home/testing/reset`);
  const product = await createProduct(page.request, token, NAMA, 7);
  await createFeatured(page.request, token, NAMA, `/product/${product._id}`, 7);
});

test('produk yang dihapus hilang dari homepage', async ({ page }) => {
  await page.goto('/kelola-produk');
  const row = page.locator('tr').filter({ hasText: NAMA });
  await expect(row).toBeVisible();

  await row.getByRole('button').last().click();
  await page.getByRole('button', { name: 'Ya, hapus!' }).click();
  await expect(row).toHaveCount(0);

  await page.goto('/');
  await expect(page.getByText(NAMA)).toHaveCount(0);
});
