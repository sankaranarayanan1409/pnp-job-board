import { expect, test } from 'vitest';
import { PARSER_NAME } from '../src/index.ts';

test('the package loads', () => {
  expect(PARSER_NAME).toBe('pnp-parser 0.1');
});
