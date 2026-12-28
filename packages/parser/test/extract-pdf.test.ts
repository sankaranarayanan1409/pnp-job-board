import { readFile } from 'node:fs/promises';
import { expect, test } from 'vitest';
import { extractPdf } from '../src/extract/pdf.ts';

// Rendered by `npm run render`, which `npm test` runs first.
const load = async (id: string) => extractPdf(await readFile(new URL(`../../../eval/out/${id}.pdf`, import.meta.url)));

test('keeps a title and its right-aligned date on one line', async () => {
  const lines = await load('jake-01');
  const title = lines.find((l) => l.text.startsWith('Software Engineer\t'));
  expect(title?.text).toBe('Software Engineer\tJul 2023 – Present');
  expect(title?.bold).toBe(true);
});

test('reports the name as the largest line', async () => {
  const lines = await load('jake-01');
  const largest = lines.reduce((a, b) => (b.size > a.size ? b : a));
  expect(largest.text).toBe('Asha Rao');
});

test('reads a sidebar fully before the main column', async () => {
  const texts = (await load('two-03')).map((l) => l.text);
  expect(texts).not.toContainEqual(expect.stringContaining('\t'));
  expect(texts.indexOf('CGPA: 8.8/10')).toBeLessThan(texts.indexOf('EXPERIENCE'));
  expect(texts.indexOf('EXPERIENCE')).toBeLessThan(texts.indexOf('Embedded Engineer'));
});

test('finds the columns when the main column is short', async () => {
  const texts = (await load('two-06')).map((l) => l.text);
  expect(texts).not.toContainEqual(expect.stringContaining('\t'));
});
