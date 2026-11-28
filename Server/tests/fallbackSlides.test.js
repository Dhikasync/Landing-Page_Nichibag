import test from 'node:test';
import assert from 'node:assert/strict';

import { createFallbackSlides } from '../../src/utils/fallbackSlides.js';

test('fallback carousel punya 3 slide dari aset lokal', () => {
  const assets = ['/a.png', '/b.png', '/c.png'];
  const slides = createFallbackSlides(assets);

  assert.equal(slides.length, 3);
  assert.deepEqual(
    slides.map((slide) => slide.url),
    assets
  );
});

test('fallback slide punya id unik dan link katalog', () => {
  const slides = createFallbackSlides(['/a.png', '/b.png', '/c.png']);

  assert.equal(new Set(slides.map((slide) => slide._id)).size, 3);
  assert.ok(slides.every((slide) => slide.link === '/katalog'));
});

test('fallback tidak bergantung pada jumlah aset', () => {
  assert.deepEqual(createFallbackSlides([]), []);
});
