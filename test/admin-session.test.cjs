/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { randomBytes } = require('node:crypto');
const ts = require('typescript');

test('sesi admin menolak token palsu, kedaluwarsa dan password yang telah diganti', () => {
  const env = { ADMIN_USERNAME: 'admin-test', ADMIN_PASSWORD: randomBytes(24).toString('hex'), ADMIN_SESSION_SECRET: randomBytes(32).toString('hex') };
  const exports = {};
  const source = ts.transpileModule(fs.readFileSync(path.resolve(__dirname, '../src/lib/admin-access.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  vm.runInNewContext(source, { exports, require, Buffer, Response, process: { env } });
  assert.equal(exports.verifyAdminCredentials('admin-test', env.ADMIN_PASSWORD), true);
  assert.equal(exports.verifyAdminCredentials('admin-test', 'invalid'), false);
  const now = Date.now();
  const token = exports.createAdminSession(now);
  const request = value => new Request('http://localhost/admin', { headers: { cookie: `${exports.ADMIN_COOKIE}=${value}` } });
  assert.equal(exports.hasAdminSession(request(token), now), true);
  assert.equal(exports.hasAdminSession(request(token + 'x'), now), false);
  assert.equal(exports.hasAdminSession(request(token), now + exports.SESSION_SECONDS * 1000), false);
  assert.equal(exports.hasAdminSession(request('untrusted.payload'), now), false);
  env.ADMIN_PASSWORD = randomBytes(24).toString('hex');
  assert.equal(exports.hasAdminSession(request(token), now), false);
  assert.equal(exports.checkAdminAccess(request(token)).status, 401);
});
