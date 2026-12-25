import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { createStorage } from '../../src/core/storage.js';

/** localStorage with a size limit. */
class FakeStorage {
  items = new Map();
  limit = Infinity;
  get length() { return this.items.size; }
  key(index) { return [...this.items.keys()][index] ?? null; }
  getItem(key) { return this.items.get(key) ?? null; }
  removeItem(key) { this.items.delete(key); }
  setItem(key, value) {
    let used = value.length;
    for (const [other, text] of this.items) if (other !== key) used += text.length;
    if (used > this.limit) throw new DOMException('full', 'QuotaExceededError');
    this.items.set(key, value);
  }
}

const MAIN = 'trollfight.save.1';
const BACKUP = 'trollfight.backup.1';
const options = { version: 1 };
let backend;
let storage;
const save = (data, version = 1) => storage.save('1', { version, data, meta: { gold: data.gold } });

beforeEach(() => {
  mock.method(console, 'warn', () => {});
  backend = new FakeStorage();
  storage = createStorage(backend);
});

test('round trip', () => {
  assert.deepEqual(save({ gold: 5, name: 'Üna\n"x"' }), { ok: true });
  assert.deepEqual(storage.load('1', options), { ok: true, data: { gold: 5, name: 'Üna\n"x"' }, meta: { gold: 5 } });
  assert.deepEqual(storage.load('2', options), { ok: false, reason: 'empty' });
});

test('any damage to the newest save falls back to the previous one', () => {
  for (const damage of [
    (text) => text.slice(0, -4),
    (text) => text.replace('"gold":2}', '"gold":9}'),
    (text) => text.replace('"meta":{"gold":2}', '"meta":{"gold":9}'),
    () => 'nonsense',
    () => '',
  ]) {
    save({ gold: 1 });
    save({ gold: 2 });
    const damaged = damage(backend.getItem(MAIN));
    assert.notEqual(damaged, backend.getItem(MAIN));
    backend.setItem(MAIN, damaged);
    const loaded = storage.load('1', options);
    assert.equal(loaded.recovered, true);
    assert.equal(loaded.data.gold, 1);
    storage.remove('1');
  }
});

test('a damaged save never replaces a good backup', () => {
  save({ gold: 1 });
  save({ gold: 2 });
  backend.setItem(MAIN, 'nonsense');
  save({ gold: 3 });
  backend.setItem(MAIN, 'nonsense');
  assert.equal(storage.load('1', options).data.gold, 1);
});

test('two damaged copies are reported and kept', () => {
  save({ gold: 1 });
  save({ gold: 2 });
  backend.setItem(MAIN, 'x');
  backend.setItem(BACKUP, 'y');
  assert.deepEqual(storage.load('1', options), { ok: false, reason: 'corrupt' });
  assert.equal(backend.length, 2);
  assert.equal(storage.list()[0].ok, false);
});

test('a save that fails validation falls back too', () => {
  save({ gold: 1 });
  save({ gold: -2 });
  const validate = (data) => (data.gold < 0 ? ['negative gold'] : []);
  assert.equal(storage.load('1', { version: 1, validate }).data.gold, 1);
});

test('recovering keeps the good copy through the next save', () => {
  const strict = { version: 1, validate: (data) => (data.gold < 0 ? ['negative gold'] : []) };
  save({ gold: 1 });
  save({ gold: -2 });
  assert.equal(storage.load('1', strict).recovered, true);
  save({ gold: 3 });
  backend.setItem(MAIN, 'nonsense');
  assert.equal(storage.load('1', strict).data.gold, 1);
});

test('old saves migrate one version at a time; newer ones are refused', () => {
  save({ gold: 1 });
  const migrations = { 1: (d) => ({ ...d, silver: 2 }), 2: (d) => ({ ...d, total: d.gold + d.silver }) };
  assert.deepEqual(storage.load('1', { version: 3, migrations }).data, { gold: 1, silver: 2, total: 3 });
  assert.deepEqual(storage.load('1', { version: 3 }), { ok: false, reason: 'corrupt' });
  save({ gold: 1 }, 5);
  assert.deepEqual(storage.load('1', options), { ok: false, reason: 'too_new' });
});

test('full storage gives up the backup first, then keeps the old save', () => {
  save({ gold: 1 });
  backend.limit = backend.getItem(MAIN).length + 10;
  assert.deepEqual(save({ gold: 2 }), { ok: true });
  assert.equal(storage.load('1', options).data.gold, 2);
  assert.deepEqual(save({ gold: 3, extra: 'x'.repeat(500) }), { ok: false, reason: 'full' });
  assert.equal(storage.load('1', options).data.gold, 2);
});

test('list shows each slot once, newest first', () => {
  const now = mock.method(Date, 'now', () => 100);
  save({ gold: 1 });
  save({ gold: 2 });
  now.mock.mockImplementation(() => 200);
  storage.save('auto', { version: 1, data: {}, meta: { gold: 7 } });
  now.mock.restore();
  storage.saveSettings({ music: 1 });
  assert.deepEqual(storage.list(), [
    { slot: 'auto', ok: true, meta: { gold: 7 }, savedAt: 200 },
    { slot: '1', ok: true, meta: { gold: 2 }, savedAt: 100 },
  ]);
});

test('settings ignore unknown keys, wrong types and damage', () => {
  const defaults = { music: 0.5, tips: true };
  storage.saveSettings({ music: 'loud', tips: false, junk: 1 });
  assert.deepEqual(storage.loadSettings(defaults), { music: 0.5, tips: false });
  for (const text of ['{', 'null', '3']) {
    backend.setItem('trollfight.settings', text);
    assert.deepEqual(storage.loadSettings(defaults), defaults);
  }
});

test('blocked storage never throws', () => {
  const blocked = createStorage(null);
  assert.deepEqual(blocked.save('1', { version: 1, data: {}, meta: {} }), { ok: false, reason: 'unavailable' });
  assert.deepEqual(blocked.load('1', options), { ok: false, reason: 'empty' });
  assert.deepEqual(blocked.list(), []);
  blocked.remove('1');
  blocked.saveSettings({});
  assert.deepEqual(blocked.loadSettings({ a: 1 }), { a: 1 });
});
