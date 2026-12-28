import { readFile } from 'node:fs/promises';
import { expect, test } from 'vitest';
import { extractDocx } from '../src/extract/docx.ts';

const load = async (id: string) => extractDocx(await readFile(new URL(`../../../eval/out/${id}.docx`, import.meta.url)));

test('marks list paragraphs as bullets', async () => {
  const lines = await load('docx-01');
  expect(lines.find((l) => l.text.startsWith('Built the loan'))?.bullet).toBe(true);
  expect(lines.find((l) => l.text.startsWith('Software Developer |'))?.bullet).toBe(false);
});

test('reads a layout table cell by cell', async () => {
  const texts = (await load('docx-02')).map((l) => l.text);
  const start = texts.indexOf('Product Analyst');
  expect(texts.slice(start, start + 4)).toEqual(['Product Analyst', 'Marigold Commerce', 'Apr 2023 – Present', 'Delhi']);
});
