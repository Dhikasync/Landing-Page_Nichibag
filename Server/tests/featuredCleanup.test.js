import test from 'node:test';
import assert from 'node:assert/strict';

import { featuredReferenceFilter } from '../utils/featuredCleanup.js';

test('filter menghapus featured yang menaut ke produk terhapus', () => {
  const filter = featuredReferenceFilter('abc123', 'Paper Bag Kraft Premium');

  assert.deepEqual(filter.$or, [
    { link: '/product/abc123' },
    { nama: 'Paper Bag Kraft Premium' },
  ]);
});

test('filter tidak menghapus featured produk lain', () => {
  const filter = featuredReferenceFilter('abc123', 'Paper Bag Kraft Premium');
  const other = { link: '/product/xyz789', nama: 'Gift Box Elegant' };

  const matches = filter.$or.some(
    (cond) => Object.entries(cond).every(([key, value]) => other[key] === value)
  );

  assert.equal(matches, false);
});

test('helper memanggil deleteMany sekali dan mengembalikan jumlah terhapus', async () => {
  const { removeFeaturedReferences } = await import('../utils/featuredCleanup.js');
  const calls = [];
  const FeaturedProduct = {
    deleteMany: async (filter) => {
      calls.push(filter);
      return { deletedCount: 2 };
    },
  };

  const result = await removeFeaturedReferences(FeaturedProduct, {
    id: 'abc123',
    name: 'Paper Bag Kraft Premium',
  });

  assert.equal(calls.length, 1);
  assert.deepEqual(result, { deletedCount: 2 });
});
