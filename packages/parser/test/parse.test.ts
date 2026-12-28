import { readFile } from 'node:fs/promises';
import { expect, test } from 'vitest';
import { parseResume } from '../src/index.ts';

const file = new URL('../../../eval/out/jake-01.pdf', import.meta.url);

test('parses a whole resume', async () => {
  const { resume, warnings, weakFields } = await parseResume(await readFile(file), 'resume.PDF');
  expect(resume.experience).toHaveLength(2);
  expect(warnings).toEqual([]);
  expect(weakFields).toEqual([]);
});

test('refuses other file types', async () => {
  await expect(parseResume(new Uint8Array(), 'resume.doc')).rejects.toThrow('Only PDF and DOCX');
});
