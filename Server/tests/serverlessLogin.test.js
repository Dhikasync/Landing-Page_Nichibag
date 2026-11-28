import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import mongoose from 'mongoose';

test('serverless /login tetap render meski mkdirSync gagal', async () => {
  const originalMkdirSync = fs.mkdirSync;
  let server;
  fs.mkdirSync = () => {
    throw new Error('READONLY /var/task');
  };

  process.env.VERCEL = '1';
  process.env.NODE_ENV = 'production';
  process.env.MONGO_URI =
    process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nichibag_login_regression';
  process.env.JWT_SECRET = 'test-jwt-secret';
  process.env.ADMIN_USERNAME = 'admin';
  process.env.ADMIN_PASSWORD = 'admin123';
  process.env.CORS_ORIGIN = 'https://contoh.vercel.app';
  process.env.CLOUDINARY_CLOUD_NAME = 'test';
  process.env.CLOUDINARY_API_KEY = 'test';
  process.env.CLOUDINARY_API_SECRET = 'test';

  try {
    const { default: app } = await import('../../api/index.js');
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const port = server.address().port;

    const response = await fetch(`http://127.0.0.1:${port}/login`);
    const html = await response.text();

    assert.equal(response.status, 200);
    assert.match(html, /id="root"/);
    assert.doesNotMatch(html, /FUNCTION_INVOCATION_FAILED/);

  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    fs.mkdirSync = originalMkdirSync;
  }
});
