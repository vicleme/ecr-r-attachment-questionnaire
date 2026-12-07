import { ITEMS } from './items.js';

export const SCALE_MIN = 1;
export const SCALE_MAX = 7;
export const MIDPOINT = 4;

/** Value of an answer after reverse keying (1 <-> 7, 2 <-> 6, ...). */
export function keyed(item, value) {
  return item.reversed ? SCALE_MIN + SCALE_MAX - value : value;
}

function assertValid(answers) {
  for (const item of ITEMS) {
    const v = answers[item.id];
    if (v === undefined || v === null) {
      throw new Error(`Missing answer for item ${item.id}`);
    }
    if (!Number.isInteger(v) || v < SCALE_MIN || v > SCALE_MAX) {
      throw new Error(`Invalid answer for item ${item.id}: ${v}`);
    }
  }
}

export function isComplete(answers) {
  try {
    assertValid(answers);
    return true;
  } catch {
    return false;
  }
}

/**
 * Mean of each scale after reverse keying.
 * @param {Record<number, number>} answers item id -> 1..7
 * @returns {{anxiety: number, avoidance: number}}
 */
export function score(answers) {
  assertValid(answers);
  const sums = { anxiety: 0, avoidance: 0 };
  const counts = { anxiety: 0, avoidance: 0 };
  for (const item of ITEMS) {
    sums[item.scale] += keyed(item, answers[item.id]);
    counts[item.scale] += 1;
  }
  return {
    anxiety: sums.anxiety / counts.anxiety,
    avoidance: sums.avoidance / counts.avoidance,
  };
}

/** Rounded for display only. */
export function round2(n) {
  return Math.round(n * 100) / 100;
}

/** Illustrative bands around the scale, not clinical cutoffs. */
export function level(value) {
  if (value < 3) return 'low';
  if (value < 5) return 'moderate';
  return 'high';
}

/**
 * Region of the anxiety x avoidance plane (Bartholomew-style labels).
 * The boundary is the scale midpoint, which is a simplification.
 */
export function region(anxiety, avoidance) {
  const highAnx = anxiety >= MIDPOINT;
  const highAvo = avoidance >= MIDPOINT;
  if (!highAnx && !highAvo) return 'secure';
  if (highAnx && !highAvo) return 'preoccupied';
  if (!highAnx && highAvo) return 'dismissing';
  return 'fearful';
}

/** True when a score sits close enough to the midpoint that the region is shaky. */
export function nearBoundary(value, margin = 0.5) {
  return Math.abs(value - MIDPOINT) < margin;
}
