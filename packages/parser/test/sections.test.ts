import { expect, test } from 'vitest';
import type { Line } from '../src/extract/line.ts';
import { splitSections } from '../src/sections.ts';

const line = (text: string, style: Partial<Line> = {}): Line => ({
  text, page: 1, x: 0, size: 10, bold: false, bullet: false, ...style,
});

test('splits on headings, including unusual ones', () => {
  const sections = splitSections([
    line('Asha Rao', { size: 22 }),
    line('Where I’ve Worked', { bold: true }),
    line('Built the billing experience for our partners and their many customers'),
    line('SKILLS'),
    line('Java'),
  ]);
  expect(sections.header.map((l) => l.text)).toEqual(['Asha Rao']);
  expect(sections.experience).toHaveLength(1);
  expect(sections.skills.map((l) => l.text)).toEqual(['Java']);
});

test('does not treat a plain sentence-case word as a heading', () => {
  const sections = splitSections([line('a long line of body text here'), line('Experience')]);
  expect(sections.experience).toHaveLength(0);
});
