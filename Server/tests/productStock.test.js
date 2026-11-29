import test from 'node:test';
import assert from 'node:assert/strict';

import Product from '../models/Product.js';
import FeaturedProduct from '../models/FeaturedProduct.js';
import { SEED_PRODUCTS, SEED_FEATURED } from '../utils/seedContent.js';

test('setiap produk seed punya stok angka', () => {
  assert.equal(SEED_PRODUCTS.length, 3);
  for (const product of SEED_PRODUCTS) {
    assert.equal(typeof product.stock, 'number');
    assert.ok(product.stock >= 0);
  }
});

test('featured seed membawa stok dari produk yang sama', () => {
  assert.equal(SEED_FEATURED.length, 3);
  for (const featured of SEED_FEATURED) {
    const product = SEED_PRODUCTS.find((item) => item.name === featured.nama);
    assert.ok(product, `Produk "${featured.nama}" harus ada`);
    assert.equal(featured.stock, product.stock);
  }
});

test('schema FeaturedProduct menyimpan stok untuk kartu home', () => {
  const doc = new FeaturedProduct(SEED_FEATURED[0]).toObject();
  assert.equal(doc.stock, SEED_FEATURED[0].stock);
});

test('schema Product menyimpan stok dan default 0', () => {
  const doc = new Product({ name: 'Tanpa stok', price: 1000 }).toObject();
  assert.equal(doc.stock, 0);

  const withStock = new Product({ name: 'Ada stok', price: 1000, stock: 12 }).toObject();
  assert.equal(withStock.stock, 12);
});

test('stok seed tetap utuh setelah melewati schema', () => {
  for (const seed of SEED_PRODUCTS) {
    const doc = new Product(seed).toObject();
    assert.equal(doc.stock, seed.stock);
  }
});
