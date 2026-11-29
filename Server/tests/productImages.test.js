import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SEED_PRODUCTS,
  SEED_CATEGORIES,
  SEED_FEATURED,
} from '../utils/seedContent.js';

const EXPECTED = {
  'Paper bag': '/seed/paperbag.png',
  'Gift box': '/seed/giftbox.png',
  Ribbon: '/seed/ribbon.png',
};

test('gambar produk seed sesuai kategorinya', () => {
  for (const product of SEED_PRODUCTS) {
    assert.equal(
      product.colors[0].imageUrls[0],
      EXPECTED[product.category],
      `${product.name} memakai gambar yang salah`
    );
  }
});

test('gambar kategori seed sesuai namanya', () => {
  for (const category of SEED_CATEGORIES) {
    assert.equal(category.url, EXPECTED[category.nama]);
  }
});

test('gambar featured seed mengikuti produknya', () => {
  for (const featured of SEED_FEATURED) {
    const product = SEED_PRODUCTS.find((item) => item.name === featured.nama);
    assert.equal(featured.url, product.colors[0].imageUrls[0]);
  }
});
