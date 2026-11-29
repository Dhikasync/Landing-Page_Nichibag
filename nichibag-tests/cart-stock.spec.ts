import { test, expect } from '@playwright/test';
import { API_BASE, apiToken, createProduct } from './helpers/api';

let productId: string;

test.beforeEach(async ({ page }) => {
  const token = await apiToken(page);
  await page.request.post(`${API_BASE}/products/testing/reset`);
  const product = await createProduct(page.request, token, 'Stok Terbatas', 15);
  productId = product._id;

  await page.goto('/');
  await page.evaluate(() => localStorage.removeItem('nichibag_cart'));
});

test('quantity dibatasi stok di detail dan keranjang', async ({ page }) => {
  await page.goto(`/product/${productId}`);
  await page.waitForLoadState('networkidle');
  const plus = page.getByRole('button', { name: 'Tambah jumlah' }).first();
  await expect(plus).toBeVisible();
  for (let i = 0; i < 20; i += 1) {
    if (!(await plus.isEnabled())) break;
    await plus.click();
  }

  const detailQty = await page.locator('span.w-10').first().textContent();
  expect(Number(detailQty)).toBe(15);
  await expect(plus).toBeDisabled();

  await page.getByRole('button', { name: /Keranjang/ }).click();
  await page.goto('/cart');

  const cartPlus = page
    .getByRole('button', { name: 'Tambah jumlah di keranjang' })
    .first();
  for (let i = 0; i < 20; i += 1) {
    if (!(await cartPlus.isEnabled())) break;
    await cartPlus.click();
  }

  const cartQty = await page.locator('span.w-6').first().textContent();
  expect(Number(cartQty)).toBe(15);
  await expect(cartPlus).toBeDisabled();
});
