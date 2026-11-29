import test from 'node:test';
import assert from 'node:assert/strict';

import { repairHomeContent } from '../utils/featuredRepair.js';

const featuredModel = (docs) => ({
  docs,
  find: async () => docs,
  deleteMany: async (filter) => {
    const ids = new Set((filter._id?.$in || []).map(String));
    const before = docs.length;
    for (let i = docs.length - 1; i >= 0; i -= 1) {
      if (ids.has(String(docs[i]._id))) docs.splice(i, 1);
    }
    return { deletedCount: before - docs.length };
  },
  updateMany: async (filter, update) => {
    let modified = 0;
    for (const doc of docs) {
      if (filter.nama && doc.nama !== filter.nama) continue;
      Object.assign(doc, update.$set);
      modified += 1;
    }
    return { modifiedCount: modified };
  },
});

const productModel = (docs) => ({
  find: async () => docs,
  updateMany: async () => ({ modifiedCount: 0 }),
});

const categoryModel = (docs) => ({
  docs,
  find: async () => docs,
  updateMany: async (filter, update) => {
    let modified = 0;
    for (const doc of docs) {
      if (filter.nama && doc.nama !== filter.nama) continue;
      if (filter.url?.$regex && !(doc.url || '').startsWith('/uploads/')) continue;
      Object.assign(doc, update.$set);
      modified += 1;
    }
    return { modifiedCount: modified };
  },
});

const carouselModel = (docs) => ({
  docs,
  updateMany: async (filter, update) => {
    let modified = 0;
    for (const doc of docs) {
      if (filter.url?.$regex && !(doc.url || '').startsWith('/uploads/')) continue;
      Object.assign(doc, update.$set);
      modified += 1;
    }
    return { modifiedCount: modified };
  },
});

const silent = { log() {}, warn() {}, error() {} };

const seedDocs = () => [
  { _id: 'r1', nama: 'Ribbon Satin', link: '/katalog?category=Ribbon', createdAt: '2026-11-01' },
  { _id: 'r2', nama: 'Ribbon Satin', link: '/katalog?category=Ribbon', createdAt: '2026-11-03' },
  { _id: 'g1', nama: 'Gift Box Elegant', link: '/katalog?category=Gift%20box', createdAt: '2026-11-01' },
  { _id: 'g2', nama: 'Gift Box Elegant', link: '/katalog?category=Gift%20box', createdAt: '2026-11-02' },
  { _id: 'p1', nama: 'Paper Bag Kraft Premium', link: '/katalog?category=Paper%20bag', createdAt: '2026-11-01' },
  { _id: 'orphan', nama: 'frieren', link: '/product/6988bdfb4b62f3a144b7d04d', createdAt: '2026-11-04' },
];

test('repairHomeContent menyisakan satu featured per nama', async () => {
  const featured = featuredModel(seedDocs());
  await repairHomeContent({
    FeaturedProduct: featured,
    Product: productModel([
      { _id: 'prod1', name: 'Ribbon Satin' },
      { _id: 'prod2', name: 'Gift Box Elegant' },
      { _id: 'prod3', name: 'Paper Bag Kraft Premium' },
    ]),
    Category: categoryModel([]),
    logger: silent,
  });

  const names = featured.docs.map((doc) => doc.nama);
  assert.equal(new Set(names).size, names.length);
  assert.equal(featured.docs.length, 3);
  assert.ok(featured.docs.some((doc) => doc._id === 'r2'));
  assert.ok(!featured.docs.some((doc) => doc._id === 'r1'));
});

test('repairHomeContent membuang featured yang menaut ke produk terhapus', async () => {
  const featured = featuredModel(seedDocs());
  await repairHomeContent({
    FeaturedProduct: featured,
    Product: productModel([{ _id: 'prod1', name: 'Ribbon Satin' }]),
    Category: categoryModel([]),
    logger: silent,
  });

  assert.ok(!featured.docs.some((doc) => doc.nama === 'frieren'));
  assert.ok(featured.docs.every((doc) => !doc.link.startsWith('/product/')));
});

test('repairHomeContent mengganti URL /uploads/ kategori dengan aset lokal', async () => {
  const categories = categoryModel([
    { nama: 'Paper bag', url: '/uploads/1770569210180-837254749.jpeg' },
    { nama: 'Gift box', url: '/seed/hero2.png' },
  ]);

  await repairHomeContent({
    FeaturedProduct: featuredModel([]),
    Product: productModel([]),
    Category: categories,
    logger: silent,
  });

  assert.equal(categories.docs[0].url, '/seed/paperbag.png');
  assert.equal(categories.docs[1].url, '/seed/giftbox.png');
});

test('repairHomeContent memperbaiki gambar produk dan featured yang tertukar', async () => {
  const updates = [];
  const products = productModel([]);
  products.updateMany = async (filter, update) => {
    updates.push({ model: 'Product', filter, update });
    return { modifiedCount: 1 };
  };
  const featured = featuredModel([]);
  featured.updateMany = async (filter, update) => {
    updates.push({ model: 'FeaturedProduct', filter, update });
    return { modifiedCount: 1 };
  };

  await repairHomeContent({
    FeaturedProduct: featured,
    Product: products,
    Category: categoryModel([]),
    logger: silent,
  });

  const productImage = updates.find(
    (item) => item.model === 'Product' && item.filter.productCode === 'NB-SEED-001'
  );
  assert.equal(productImage.update.$set['colors.0.imageUrls.0'], '/seed/paperbag.png');
  const featuredImage = updates.find(
    (item) => item.model === 'FeaturedProduct' && item.filter.nama === 'Paper Bag Kraft Premium'
  );
  assert.equal(featuredImage.update.$set.url, '/seed/paperbag.png');
});

test('repairHomeContent menambal stok featured dari produk', async () => {
  const featured = featuredModel([
    { _id: 'f1', nama: 'Ribbon Satin', link: '/katalog?category=Ribbon', price: 1000 },
  ]);

  await repairHomeContent({
    FeaturedProduct: featured,
    Product: productModel([
      { _id: 'p1', name: 'Ribbon Satin', stock: 40 },
    ]),
    Category: categoryModel([]),
    logger: silent,
  });

  assert.equal(featured.docs[0].stock, 40);
});

test('repairHomeContent mengganti URL /uploads/ carousel dengan aset lokal', async () => {
  const carousels = carouselModel([
    { url: '/uploads/1770569151339-508470199.jpg', link: 'https://gemini.google.com/app' },
  ]);

  await repairHomeContent({
    FeaturedProduct: featuredModel([]),
    Product: productModel([]),
    Category: categoryModel([]),
    Carousel: carousels,
    logger: silent,
  });

  assert.equal(carousels.docs[0].url, '/seed/hero1.png');
});

test('repairHomeContent idempotent bila dijalankan dua kali', async () => {
  const featured = featuredModel(seedDocs());
  const args = {
    FeaturedProduct: featured,
    Product: productModel([
      { _id: 'prod1', name: 'Ribbon Satin' },
      { _id: 'prod2', name: 'Gift Box Elegant' },
      { _id: 'prod3', name: 'Paper Bag Kraft Premium' },
    ]),
    Category: categoryModel([]),
    logger: silent,
  };

  await repairHomeContent(args);
  const first = featured.docs.length;
  await repairHomeContent(args);

  assert.equal(featured.docs.length, first);
});
