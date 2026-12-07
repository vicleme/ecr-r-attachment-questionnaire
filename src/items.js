// Item structure of the ECR-R (Fraley, Waller & Brennan, 2000).
// Items 1-18 form the attachment-related anxiety scale, items 19-36 the avoidance scale.
// The texts live in src/locales/*.json (same order, index = id - 1).

// Reverse keyed items, as published in the scoring information of the instrument.
export const REVERSED_IDS = new Set([
  9, 11, // anxiety
  20, 22, 26, 27, 28, 29, 30, 31, 33, 34, 35, 36, // avoidance
]);

export const ITEM_COUNT = 36;

export const ITEMS = Array.from({ length: ITEM_COUNT }, (_, i) => {
  const id = i + 1;
  return {
    id,
    scale: id <= 18 ? 'anxiety' : 'avoidance',
    reversed: REVERSED_IDS.has(id),
  };
});
