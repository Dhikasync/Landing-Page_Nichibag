import test from 'node:test';
import assert from 'node:assert/strict';

import { clampQuantity, mergeCartQuantity } from '../../src/utils/cart.js';

test('quantity tidak boleh melebihi stok', () => {
  assert.equal(clampQuantity(20, 15), 15);
  assert.equal(clampQuantity(10, 15), 10);
});

test('stok 0 membuat quantity 0', () => {
  assert.equal(clampQuantity(3, 0), 0);
  assert.equal(clampQuantity(-2, 5), 0);
});

test('gabungan quantity dibatasi stok', () => {
  assert.equal(mergeCartQuantity(10, 10, 15), 15);
  assert.equal(mergeCartQuantity(0, 1, 0), 0);
});
