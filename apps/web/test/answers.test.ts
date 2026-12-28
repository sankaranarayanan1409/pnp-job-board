import { afterEach, expect, test, vi } from 'vitest';
import { emptyAnswers, loadAnswers, today } from '../src/answers.ts';

afterEach(() => vi.unstubAllGlobals());

test('starts empty when storage is blocked', () => {
  vi.stubGlobal('localStorage', { getItem: () => { throw new Error('blocked'); } });
  expect(loadAnswers()).toEqual(emptyAnswers);
});

test('formats the date the candidate sees', () => {
  expect(today(new Date(2027, 1, 7))).toBe('2027-02-07');
});
