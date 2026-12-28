import { expect, test } from 'vitest';
import { toBars } from '../src/timeline.ts';

const role = (startDate: string, endDate: string | null) => ({ title: 'Engineer', startDate, endDate, location: '', highlights: [] });

test('draws one bar per role, oldest first', () => {
  const experience = [{ company: 'Acme', formerNames: [], roles: [role('2023-01', null), role('2021-01', '2022-12')] }];
  const bars = toBars(experience, new Date(2024, 11, 15));
  expect(bars).toMatchObject([{ left: 0, width: 50 }, { left: 50, width: 50 }]);
});

test('skips a role whose date is half typed', () => {
  expect(toBars([{ company: 'Acme', formerNames: [], roles: [role('20', null)] }], new Date())).toEqual([]);
});
