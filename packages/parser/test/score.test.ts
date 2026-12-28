import { expect, test } from 'vitest';
import { fixtures } from '../../../eval/fixtures/index.ts';
import { score } from '../../../eval/score.ts';
import type { Resume } from '../src/types.ts';

const truth = fixtures.find((f) => f.id === 'jake-02')!.resume;

test('a perfect parse is fully right', () => {
  expect(score(truth, structuredClone(truth))).toMatchObject({ roleCountExact: true, fullyRight: true });
});

test('two roles merged into one are caught', () => {
  const merged = structuredClone(truth);
  merged.experience[0].roles.pop();
  expect(score(truth, merged)).toMatchObject({ roleCountExact: false, fullyRight: false, roleFields: { right: 7, total: 14 } });
});

test.each([
  ['a lost former name', 'jake-04', (r: Resume) => { r.experience[0].formerNames = []; }],
  ['a lost highlight', 'jake-02', (r: Resume) => { r.experience[0].roles[0].highlights = []; }],
  ['a lost project', 'jake-01', (r: Resume) => { r.projects = []; }],
  ['an invented project', 'jake-02', (r: Resume) => { r.projects = [{ name: 'Extra', url: null, highlights: [] }]; }],
])('%s is not fully right', (_, id, damage) => {
  const original = fixtures.find((f) => f.id === id)!.resume;
  const parsed = structuredClone(original);
  damage(parsed);
  expect(score(original, parsed).fullyRight).toBe(false);
});
