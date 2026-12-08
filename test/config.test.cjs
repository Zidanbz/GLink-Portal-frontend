const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function loadConfig(fetch = async () => ({ ok: true, json: async () => ({ success: true, config: null }) })) {
  const cache = new Map(), storage = new Map();
  const scope = { structuredClone, fetch, localStorage: { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) }, window: { dispatchEvent() {} }, Event: class {} };
  function load(filename) {
    if (cache.has(filename)) return cache.get(filename);
    const exports = {};
    const source = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
    vm.runInNewContext(source, { ...scope, exports, require: name => load(path.resolve(path.dirname(filename), name + '.ts')) });
    cache.set(filename, exports);
    return exports;
  }
  return { storage, lib: load(path.resolve(__dirname, '../src/lib/config.ts')) };
}

test('konfigurasi lama digabung per menu tanpa kehilangan label baru', () => {
  const { lib } = loadConfig();
  const config = lib.normalizeConfig({ headers: { izin: { document_title: 'Judul tersimpan' } } });
  assert.equal(config.headers.izin.document_title, 'Judul tersimpan');
  assert.equal(config.headers.izin.section_ttd, lib.DEFAULT_APP_CONFIG.headers.izin.section_ttd);
  assert.equal(config.labels.pekerjaan.lokasi_pekerjaan, lib.DEFAULT_APP_CONFIG.labels.pekerjaan.lokasi_pekerjaan);
  assert.ok(config.dropdowns.daftar_atasan.length);
});

test('gagal simpan di server tidak mengubah cache atau melaporkan sukses', async () => {
  for (const mode of ['offline', 'rejected']) {
    const { lib, storage } = loadConfig(async () => { if (mode === 'offline') throw new Error('offline'); return { ok: false, json: async () => ({ success: false, message: 'Ditolak' }) }; });
    assert.equal((await lib.persistAppConfig(lib.DEFAULT_APP_CONFIG)).success, false);
    assert.equal(storage.size, 0);
  }
});

test('berhasil simpan memperbarui cache; gagal membaca server tetap terdeteksi', async () => {
  const { lib, storage } = loadConfig();
  assert.equal((await lib.persistAppConfig(lib.DEFAULT_APP_CONFIG)).success, true);
  assert.equal(storage.size, 1);
  const failing = loadConfig(async () => ({ ok: false, json: async () => ({ success: false }) }));
  await assert.rejects(failing.lib.fetchAppConfig());
});


test('konfigurasi petugas lama menjadi daftar nama/telepon tanpa kehilangan data', () => {
  const { lib } = loadConfig();
  const config = lib.normalizeConfig({ dropdowns: { k3_officers: { nama_koordinator_lap: 'Koordinator Lama', telp_koordinator_lap: '081234567890', pengawas: 'Pengawas Lama', telp_pengawas: '081234567891', petugas_hse: 'Petugas Lama', telp_petugas_hse: '081234567892' } } });
  assert.equal(config.dropdowns.k3_personnel.koordinator[0].nama, 'Koordinator Lama');
  assert.equal(config.dropdowns.k3_personnel.koordinator[0].telepon, '081234567890');
  assert.equal(config.dropdowns.k3_personnel.hse[0].nama, 'Petugas Lama');
  assert.equal(config.dropdowns.k3_personnel.pengawas[0].telepon, '081234567891');
});

test('default nama dan telepon tetap satu pasangan setelah urutan petugas berubah', () => {
  const { lib } = loadConfig();
  const original = lib.normalizeConfig(null);
  const contacts = [{ nama: 'Petugas Baru', telepon: '+62 812-3456-7890' }, ...original.dropdowns.k3_personnel.hse];
  const config = lib.updateK3Personnel(original, 'hse', contacts);
  assert.equal(config.dropdowns.k3_officers.petugas_hse, contacts[0].nama);
  assert.equal(config.dropdowns.k3_officers.telp_petugas_hse, contacts[0].telepon);
  assert.notEqual(original.dropdowns.k3_personnel.hse.length, config.dropdowns.k3_personnel.hse.length);
  const normalized = lib.normalizeConfig(config);
  assert.equal(normalized.dropdowns.k3_personnel.hse.length, 2);
  assert.equal(normalized.dropdowns.k3_officers.telp_petugas_hse, contacts[0].telepon);
});
