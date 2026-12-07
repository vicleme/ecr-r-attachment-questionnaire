import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, REVERSED_IDS } from '../src/items.js';
import { score, keyed, isComplete, region, level, nearBoundary } from '../src/scoring.js';

const allAnswers = (value) => Object.fromEntries(ITEMS.map((i) => [i.id, value]));
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not close to ${b}`);

test('items 1-18 are anxiety and 19-36 are avoidance', () => {
  assert.equal(ITEMS.length, 36);
  assert.ok(ITEMS.slice(0, 18).every((i) => i.scale === 'anxiety'));
  assert.ok(ITEMS.slice(18).every((i) => i.scale === 'avoidance'));
});

test('reverse keyed items match the published scoring information', () => {
  const expected = [9, 11, 20, 22, 26, 27, 28, 29, 30, 31, 33, 34, 35, 36];
  assert.deepEqual([...REVERSED_IDS].sort((a, b) => a - b), expected);
  assert.equal(ITEMS.filter((i) => i.reversed).length, 14);
});

test('reverse keying maps 1<->7, 2<->6, 4 stays', () => {
  const rev = ITEMS.find((i) => i.id === 9);
  const normal = ITEMS.find((i) => i.id === 1);
  assert.equal(keyed(rev, 6), 2);
  assert.equal(keyed(rev, 1), 7);
  assert.equal(keyed(rev, 4), 4);
  assert.equal(keyed(normal, 6), 6);
});

test('all 4s gives 4 on both scales', () => {
  const s = score(allAnswers(4));
  close(s.anxiety, 4);
  close(s.avoidance, 4);
});

test('all 1s: 16 normal + 2 reversed items on anxiety, 6 normal + 12 reversed on avoidance', () => {
  const s = score(allAnswers(1));
  close(s.anxiety, (16 * 1 + 2 * 7) / 18);
  close(s.avoidance, (6 * 1 + 12 * 7) / 18);
});

test('all 7s', () => {
  const s = score(allAnswers(7));
  close(s.anxiety, (16 * 7 + 2 * 1) / 18);
  close(s.avoidance, (6 * 7 + 12 * 1) / 18);
});

test('a single changed answer moves only its own scale', () => {
  const answers = allAnswers(4);
  answers[1] = 7; // anxiety, not reversed: +3 over 18 items
  const s = score(answers);
  close(s.anxiety, 4 + 3 / 18);
  close(s.avoidance, 4);

  const answers2 = allAnswers(4);
  answers2[20] = 7; // avoidance, reversed: keyed 1, so -3 over 18 items
  const s2 = score(answers2);
  close(s2.anxiety, 4);
  close(s2.avoidance, 4 - 3 / 18);
});

test('missing, out of range and non-integer answers are rejected', () => {
  const missing = allAnswers(4);
  delete missing[10];
  assert.throws(() => score(missing), /Missing answer for item 10/);
  assert.equal(isComplete(missing), false);

  assert.throws(() => score({ ...allAnswers(4), 5: 0 }), /Invalid answer for item 5/);
  assert.throws(() => score({ ...allAnswers(4), 5: 8 }), /Invalid answer for item 5/);
  assert.throws(() => score({ ...allAnswers(4), 5: 3.5 }), /Invalid answer for item 5/);
  assert.equal(isComplete(allAnswers(4)), true);
});

test('regions split at the midpoint', () => {
  assert.equal(region(2, 2), 'secure');
  assert.equal(region(5, 2), 'preoccupied');
  assert.equal(region(2, 5), 'dismissing');
  assert.equal(region(5, 5), 'fearful');
  assert.equal(region(4, 4), 'fearful');
});

test('levels and boundary helper', () => {
  assert.equal(level(2.99), 'low');
  assert.equal(level(3), 'moderate');
  assert.equal(level(4.99), 'moderate');
  assert.equal(level(5), 'high');
  assert.equal(nearBoundary(4.3), true);
  assert.equal(nearBoundary(5), false);
});
