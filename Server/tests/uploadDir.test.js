import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';

import { ensureUploadDir } from '../utils/ensureUploadDir.js';

const fakeFs = ({ exists = false, throws = false } = {}) => {
  const calls = [];
  return {
    calls,
    existsSync: () => exists,
    mkdirSync: (dir) => {
      calls.push(dir);
      if (throws) throw new Error('EACCES');
    },
  };
};

test('serverless tidak memanggil mkdirSync sama sekali', () => {
  const fs = fakeFs();
  const result = ensureUploadDir({
    dirname: '/var/task/Server',
    fs,
    env: { VERCEL: '1' },
  });

  assert.equal(result.skipped, true);
  assert.deepEqual(fs.calls, []);
});

test('development membuat folder uploads jika belum ada', () => {
  const fs = fakeFs();
  const dirname = '/project/Server';
  const result = ensureUploadDir({ dirname, fs, env: { NODE_ENV: 'development' } });

  assert.equal(result.created, true);
  assert.deepEqual(fs.calls, [path.join(dirname, 'uploads')]);
});

test('development tidak mkdir jika folder sudah ada', () => {
  const fs = fakeFs({ exists: true });
  const result = ensureUploadDir({
    dirname: '/project/Server',
    fs,
    env: { NODE_ENV: 'development' },
  });

  assert.equal(result.created, false);
  assert.deepEqual(fs.calls, []);
});

test('kegagalan mkdir ditangkap sebagai pengaman', () => {
  const fs = fakeFs({ throws: true });
  const result = ensureUploadDir({
    dirname: '/project/Server',
    fs,
    env: { NODE_ENV: 'development' },
  });

  assert.match(result.error.message, /EACCES/);
});
