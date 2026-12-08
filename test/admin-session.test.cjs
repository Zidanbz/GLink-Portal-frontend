const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
test('session cookie verified by backend, revoked sessions denied', async () => {
  const exports = {}; let allowed = true; let authorization;
  const source = ts.transpileModule(fs.readFileSync(__dirname + '/../src/lib/admin-access.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  vm.runInNewContext(source, { exports, require, Response, URL, Headers, AbortSignal,
    process: { env: { BACKEND_URL: 'https://backend.example/api', BACKEND_API_SECRET: 's'.repeat(32) } },
    fetch: async (url, init) => { authorization = init.headers.get('authorization'); return new Response('{}', { status: allowed ? 200 : 401 }); },
  });
  const request = token => new Request('https://portal.example/admin', { headers: { cookie: `glink_admin_session=${token}` } });
  assert.equal(await exports.hasAdminSession(request('')), false);
  assert.equal(await exports.hasAdminSession(request('session')), true);
  assert.equal(authorization, 'Bearer session');
  allowed = false;
  assert.equal(await exports.hasAdminSession(request('revoked')), false);
  assert.equal((await exports.checkAdminAccess(request('forged'))).status, 401);
});
