import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isProduction,
  getMissingRequiredEnv,
  validateEnv,
} from '../config/env.js';

const REQUIRED = [
  'MONGO_URI',
  'JWT_SECRET',
  'ADMIN_PASSWORD',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'CORS_ORIGIN',
];

test('isProduction aktif untuk NODE_ENV=production atau VERCEL', () => {
  assert.equal(isProduction({}), false);
  assert.equal(isProduction({ NODE_ENV: 'development' }), false);
  assert.equal(isProduction({ NODE_ENV: 'production' }), true);
  assert.equal(isProduction({ VERCEL: '1' }), true);
});

test('production mengembalikan daftar env wajib yang kosong', () => {
  assert.deepEqual(getMissingRequiredEnv({ NODE_ENV: 'production' }), REQUIRED);
});

test('production tidak mengembalikan apa pun bila semua env wajib terisi', () => {
  const env = { NODE_ENV: 'production' };
  for (const name of REQUIRED) env[name] = 'terisi';
  assert.deepEqual(getMissingRequiredEnv(env), []);
});

test('development tidak memaksa env wajib', () => {
  assert.deepEqual(getMissingRequiredEnv({ NODE_ENV: 'development' }), []);
});

test('validateEnv melempar error berisi nama variable, bukan nilainya', () => {
  const env = {
    NODE_ENV: 'production',
    JWT_SECRET: 'jangan-tampilkan-secret-ini',
    MONGO_URI: 'mongodb+srv://user:jangan-tampilkan@host/db',
  };

  assert.throws(
    () => validateEnv(env),
    (error) => {
      assert.match(error.message, /CORS_ORIGIN/);
      assert.match(error.message, /CLOUDINARY_CLOUD_NAME/);
      assert.doesNotMatch(error.message, /jangan-tampilkan/);
      return true;
    }
  );
});

test('validateEnv tidak melempar di development', () => {
  assert.doesNotThrow(() => validateEnv({ NODE_ENV: 'development' }));
});
