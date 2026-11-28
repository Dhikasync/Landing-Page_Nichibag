import test from 'node:test';
import assert from 'node:assert/strict';

import { getAllowedOrigins, getUploadMode } from '../config/env.js';

test('CORS production dibatasi ke domain yang tercantum', () => {
  assert.deepEqual(
    getAllowedOrigins({
      NODE_ENV: 'production',
      CORS_ORIGIN: 'https://a.vercel.app, https://b.vercel.app',
    }),
    ['https://a.vercel.app', 'https://b.vercel.app']
  );
});

test('CORS development tetap terbuka untuk localhost', () => {
  assert.equal(getAllowedOrigins({ NODE_ENV: 'development' }), true);
});

test('CORS production tanpa CORS_ORIGIN tidak boleh jadi true', () => {
  assert.notEqual(getAllowedOrigins({ NODE_ENV: 'production' }), true);
});

test('upload production tanpa Cloudinary tidak boleh fallback lokal', () => {
  assert.equal(
    getUploadMode({
      NODE_ENV: 'production',
      CLOUDINARY_CLOUD_NAME: '',
      CLOUDINARY_API_KEY: '',
      CLOUDINARY_API_SECRET: '',
    }),
    'unavailable'
  );
});

test('upload production memakai Cloudinary bila lengkap', () => {
  assert.equal(
    getUploadMode({
      VERCEL: '1',
      CLOUDINARY_CLOUD_NAME: 'demo',
      CLOUDINARY_API_KEY: 'key',
      CLOUDINARY_API_SECRET: 'secret',
    }),
    'cloudinary'
  );
});

test('upload development boleh fallback lokal', () => {
  assert.equal(getUploadMode({ NODE_ENV: 'development' }), 'local');
});
