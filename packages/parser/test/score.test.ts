import { expect, test } from 'vitest';
import { fixtures } from '../../../eval/fixtures/index.ts';
import { score } from '../../../eval/score.ts';

const truth = fixtures.find((f) => f.id === 'jake-02')!.resume;

test('a perfect parse is fully right', () => {
  expect(score(truth, structuredClone(truth))).toMatchObject({ roleCountExact: true, fullyRight: true });
});

test('two roles merged into one are caught', () => {
  const merged = structuredClone(truth);
  merged.experience[0].roles.pop();
  expect(score(truth, merged)).toMatchObject({ roleCountExact: false, fullyRight: false, roleFields: { right: 4, total: 8 } });
});
