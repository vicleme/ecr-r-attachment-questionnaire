import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'locales');
const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
const locales = Object.fromEntries(
  files.map((f) => [f, JSON.parse(readFileSync(join(dir, f), 'utf8'))])
);

// Flatten an object to "a.b.c" paths, arrays count as a leaf with their length.
function paths(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) => {
    const p = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v)) return [`${p}[${v.length}]`];
    if (v && typeof v === 'object') return paths(v, p);
    return [p];
  });
}

test('there is at least one locale', () => {
  assert.ok(files.includes('en.json'));
  assert.ok(files.includes('pt-BR.json'));
});

test('every locale has exactly 36 non-empty items', () => {
  for (const [name, loc] of Object.entries(locales)) {
    assert.equal(loc.items.length, 36, `${name} items`);
    loc.items.forEach((text, i) => {
      assert.ok(typeof text === 'string' && text.trim().length > 0, `${name} item ${i + 1} is empty`);
    });
  }
});

test('all locales have the same keys and list lengths as en.json', () => {
  const reference = paths(locales['en.json']).sort();
  for (const [name, loc] of Object.entries(locales)) {
    assert.deepEqual(paths(loc).sort(), reference, `${name} is out of sync with en.json`);
  }
});

test('no empty strings and no em dashes in any locale', () => {
  const check = (name, value, where) => {
    if (typeof value === 'string') {
      assert.ok(value.trim().length > 0, `${name} ${where} is empty`);
      assert.ok(!value.includes('—'), `${name} ${where} has an em dash`);
    } else if (Array.isArray(value)) {
      value.forEach((v, i) => check(name, v, `${where}[${i}]`));
    } else if (value && typeof value === 'object') {
      Object.entries(value).forEach(([k, v]) => check(name, v, `${where}.${k}`));
    }
  };
  for (const [name, loc] of Object.entries(locales)) check(name, loc, '');
});

test('placeholders used in en.json also exist in the other locales', () => {
  const holders = (s) => (typeof s === 'string' ? [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort() : []);
  const walk = (a, b, where, name) => {
    if (typeof a === 'string') {
      assert.deepEqual(holders(b), holders(a), `${name} placeholders differ at ${where}`);
    } else if (Array.isArray(a)) {
      a.forEach((v, i) => walk(v, b[i], `${where}[${i}]`, name));
    } else if (a && typeof a === 'object') {
      Object.keys(a).forEach((k) => walk(a[k], b[k], `${where}.${k}`, name));
    }
  };
  for (const [name, loc] of Object.entries(locales)) {
    if (name !== 'en.json') walk(locales['en.json'].ui, loc.ui, 'ui', name);
  }
});
