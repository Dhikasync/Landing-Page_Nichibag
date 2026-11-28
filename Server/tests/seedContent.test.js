import test from 'node:test';
import assert from 'node:assert/strict';

import { seedContent, SEED_COUNTS } from '../utils/seedContent.js';

const fakeModel = (key) => {
  const docs = [];
  return {
    docs,
    findOne: async (filter) => docs.find((doc) => doc[key] === filter[key]) || null,
    create: async (doc) => {
      docs.push(doc);
      return doc;
    },
    updateOne: async (filter, update) => {
      const doc = docs.find((item) => item[key] === filter[key]);
      if (doc) Object.assign(doc, update.$set);
      return { modifiedCount: doc ? 1 : 0 };
    },
  };
};

const models = () => ({
  Product: fakeModel('productCode'),
  Category: fakeModel('nama'),
  Carousel: fakeModel('nama'),
  FeaturedProduct: fakeModel('nama'),
});

const silentLogger = { log() {}, warn() {}, error() {} };

test('seedContent membuat 3 produk, 3 kategori, 3 carousel', async () => {
  const m = models();
  const result = await seedContent({ ...m, logger: silentLogger });

  assert.equal(m.Product.docs.length, SEED_COUNTS.Product);
  assert.equal(m.Category.docs.length, SEED_COUNTS.Category);
  assert.equal(m.Carousel.docs.length, SEED_COUNTS.Carousel);
  assert.deepEqual(result.created, SEED_COUNTS);
});

test('seedContent idempotent bila dijalankan dua kali', async () => {
  const m = models();
  await seedContent({ ...m, logger: silentLogger });
  const second = await seedContent({ ...m, logger: silentLogger });

  assert.equal(m.Product.docs.length, SEED_COUNTS.Product);
  assert.equal(m.Category.docs.length, SEED_COUNTS.Category);
  assert.equal(m.Carousel.docs.length, SEED_COUNTS.Carousel);
  assert.deepEqual(second.created, {
    Product: 0,
    Category: 0,
    Carousel: 0,
    FeaturedProduct: 0,
  });
});

test('seedContent tidak menimpa data yang sudah ada', async () => {
  const m = models();
  m.Product.docs.push({ productCode: 'NB-SEED-001', name: 'Data lama' });

  await seedContent({ ...m, logger: silentLogger });

  assert.equal(m.Product.docs[0].name, 'Data lama');
  assert.equal(m.Product.docs.length, SEED_COUNTS.Product);
});

test('seedContent mengisi Produk Terlaris dari produk yang sudah ada', async () => {
  const m = models();
  await seedContent({ ...m, logger: silentLogger });

  assert.equal(m.FeaturedProduct.docs.length, SEED_COUNTS.FeaturedProduct);
  for (const item of m.FeaturedProduct.docs) {
    const product = m.Product.docs.find((p) => p.name === item.nama);
    assert.ok(product, `Produk "${item.nama}" harus ada di seed produk`);
    assert.equal(item.price, product.price);
    assert.match(item.url, /^\/seed\//);
  }
});

test('seedContent menambal stok produk lama yang masih 0', async () => {
  const m = models();
  m.Product.docs.push({ productCode: 'NB-SEED-001', name: 'Lama', stock: 0 });

  await seedContent({ ...m, logger: silentLogger });

  assert.equal(m.Product.docs[0].stock, 24);
  assert.equal(m.Product.docs.length, SEED_COUNTS.Product);
});

test('seedContent memakai URL gambar lokal yang stabil', async () => {
  const m = models();
  await seedContent({ ...m, logger: silentLogger });

  assert.match(m.Carousel.docs[0].url, /^\/seed\//);
  assert.match(m.Category.docs[0].url, /^\/seed\//);
  assert.match(m.Product.docs[0].colors[0].imageUrls[0], /^\/seed\//);
});

test('seedContent tidak melempar saat satu create gagal', async () => {
  const m = models();
  const logger = { log() {}, warn() {}, error() {} };
  m.Category.create = async () => {
    throw new Error('duplicate');
  };

  await assert.doesNotReject(() => seedContent({ ...m, logger }));
});
