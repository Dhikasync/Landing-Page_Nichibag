import { test, expect } from '@playwright/test';

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

test('tidak ada elemen yang stuck invisible di mobile', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(3500);

  const hidden = await page.evaluate(() =>
    [...document.querySelectorAll('main h2, main h3, main li')]
      .filter((el) => {
        const style = getComputedStyle(el);
        return style.opacity === '0' || style.visibility === 'hidden';
      })
      .map((el) => el.textContent?.trim().slice(0, 40) || el.tagName)
  );

  expect(hidden).toEqual([]);
  await expect(
    page.getByText('Temukan Kategori Produk Favorit Semua Orang!')
  ).toBeVisible();
});
