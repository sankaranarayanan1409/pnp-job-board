import { expect, test } from 'vitest';
import { fixtures } from '../../../eval/fixtures/index.ts';

test('fixture ids are unique', () => {
  expect(new Set(fixtures.map((f) => f.id)).size).toBe(fixtures.length);
});

test.each(fixtures)('$id only uses year dates when its date style is YYYY', (fixture) => {
  const starts = fixture.resume.experience.flatMap((e) => e.roles.map((r) => r.startDate));
  for (const start of starts) expect(start).toMatch(fixture.dateStyle === 'YYYY' ? /^\d{4}$/ : /^\d{4}-\d{2}$/);
});
