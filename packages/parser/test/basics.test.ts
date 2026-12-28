import { readFile } from 'node:fs/promises';
import { expect, test } from 'vitest';
import { testFixtures as fixtures } from '../../../eval/fixtures/index.ts';
import { parseBasics } from '../src/basics.ts';
import { extractDocx } from '../src/extract/docx.ts';
import { extractPdf } from '../src/extract/pdf.ts';
import { splitSections } from '../src/sections.ts';

test.each(fixtures)('$id: reads name, email, phone, location and links', async (fixture) => {
  const type = fixture.layout === 'docx' ? 'docx' : 'pdf';
  const data = await readFile(new URL(`../../../eval/out/${fixture.id}.${type}`, import.meta.url));
  const lines = await (type === 'pdf' ? extractPdf(data) : extractDocx(data));
  expect(parseBasics(lines, splitSections(lines))).toEqual(fixture.resume.basics);
});
