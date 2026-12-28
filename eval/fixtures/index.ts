import { setA } from './set-a.ts';
import { setB } from './set-b.ts';
import type { Fixture } from './types.ts';

export const fixtures = [...setA, ...setB];
export type { Fixture };

// The unit tests expect a perfect parse, so they use only the first set. The eval scores all 30.
export const testFixtures: Fixture[] = setA;
