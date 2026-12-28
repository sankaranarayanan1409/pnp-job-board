import type { Item } from './pdf.ts';

/** A sidebar layout puts at least this many runs of text at the same left edge in the right column. */
const MIN_ALIGNED_ITEMS = 8;

/**
 * Finds where the right column of a two-column page starts, or null for a one-column page.
 *
 * Right-aligned dates also sit on the right, so a column must (a) have many items starting at
 * one x, (b) hold a real share of the text, and (c) not be crossed by any line beside it.
 */
function findRightColumn(items: Item[]): number | null {
  const counts = new Map<number, number>();
  for (const item of items) counts.set(Math.round(item.x), (counts.get(Math.round(item.x)) ?? 0) + 1);

  const pageLeft = Math.min(...items.map((i) => i.x));
  const pageRight = Math.max(...items.map((i) => i.x + i.width));
  const totalChars = items.reduce((sum, i) => sum + i.text.length, 0);

  for (const [x, count] of [...counts].sort((a, b) => b[1] - a[1])) {
    if (count < MIN_ALIGNED_ITEMS || x < pageLeft + (pageRight - pageLeft) * 0.2) continue;
    const right = items.filter((i) => i.x >= x - 1);
    const left = items.filter((i) => i.x < x - 1);
    if (!left.length || right.reduce((sum, i) => sum + i.text.length, 0) < totalChars * 0.25) continue;
    const columnTop = Math.max(...right.map((i) => i.y));
    const crossed = left.some((i) => i.x + i.width > x - 1 && i.y <= columnTop);
    if (!crossed) return x;
  }
  return null;
}

/** Splits a page into blocks to read one after another: full-width header, left column, right column. */
export function readingOrder(items: Item[]): Item[][] {
  if (!items.length) return [];
  const x = findRightColumn(items);
  if (x === null) return [items];
  const right = items.filter((i) => i.x >= x - 1);
  const rest = items.filter((i) => i.x < x - 1);
  const header = rest.filter((i) => i.x + i.width > x - 1);
  const left = rest.filter((i) => i.x + i.width <= x - 1);
  return [header, left, right].filter((block) => block.length);
}
