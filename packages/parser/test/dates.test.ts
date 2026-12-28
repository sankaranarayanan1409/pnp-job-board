import { expect, test } from 'vitest';
import { findDateRanges } from '../src/dates.ts';

test.each([
  ['Jan 2023 – Present', '2023-01', null],
  ['07/2021 - 03/2023', '2021-07', '2023-03'],
  ['2021–2023', '2021', '2023'],
  ["Jan '23 to Now", '2023-01', null],
  ['September 2020 — Dec. 2021', '2020-09', '2021-12'],
])('reads %s', (text, start, end) => {
  expect(findDateRanges(text)).toMatchObject([{ start, end }]);
});

test('finds two ranges on one line', () => {
  expect(findDateRanges('2019 – 2020, 2022 – 2023')).toHaveLength(2);
});

test('ignores phone numbers and single dates', () => {
  expect(findDateRanges('+91 90000 00001, joined Jan 2023')).toEqual([]);
});
