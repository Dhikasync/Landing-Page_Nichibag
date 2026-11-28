import test from 'node:test';
import assert from 'node:assert/strict';

// Urutan import sengaja mengikuti Server/index.js: HomeRoute → kelola.js
// lebih dulu daripada model kanonik.
import { Carousel, FeaturedProduct, Category } from '../models/kelola.js';
import Product from '../models/Product.js';
import {
  SEED_CAROUSELS,
  SEED_FEATURED,
  SEED_CATEGORIES,
  SEED_PRODUCTS,
} from '../utils/seedContent.js';

test('seed carousel tetap memiliki nama dan url', () => {
  const doc = new Carousel(SEED_CAROUSELS[0]).toObject();
  assert.equal(doc.nama, SEED_CAROUSELS[0].nama);
  assert.equal(doc.url, SEED_CAROUSELS[0].url);
});

test('seed featured product tetap memiliki nama, url, dan price', () => {
  const doc = new FeaturedProduct(SEED_FEATURED[0]).toObject();
  assert.equal(doc.nama, SEED_FEATURED[0].nama);
  assert.equal(doc.url, SEED_FEATURED[0].url);
  assert.equal(doc.price, SEED_FEATURED[0].price);
});

test('seed kategori tetap memiliki nama dan url', () => {
  const doc = new Category(SEED_CATEGORIES[0]).toObject();
  assert.equal(doc.nama, SEED_CATEGORIES[0].nama);
  assert.equal(doc.url, SEED_CATEGORIES[0].url);
});

test('seed produk memiliki field yang dipakai Katalog.jsx', () => {
  const doc = new Product(SEED_PRODUCTS[0]).toObject();
  assert.equal(doc.name, SEED_PRODUCTS[0].name);
  assert.equal(doc.category, SEED_PRODUCTS[0].category);
  assert.equal(doc.price, SEED_PRODUCTS[0].price);
  assert.equal(doc.colors[0].imageUrls[0], SEED_PRODUCTS[0].colors[0].imageUrls[0]);
});
