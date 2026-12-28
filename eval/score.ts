import { isDeepStrictEqual } from 'node:util';
import type { Experience, Resume } from '../packages/parser/src/types.ts';

export interface Tally {
  right: number;
  total: number;
}

export interface Score {
  roleCountExact: boolean;
  roleFields: Tally;
  basics: Tally;
  education: Tally;
  /** Shared skills divided by all skills in either list. 1 is a perfect match. */
  skills: number;
  fullyRight: boolean;
}

const flatten = (experience: Experience[]) => experience.flatMap((job) => job.roles.map((role) => ({ ...role, company: job.company })));
type FlatRole = ReturnType<typeof flatten>[number];
const ROLE_FIELDS = ['company', 'title', 'startDate', 'endDate'] as const;

const matching = (a: FlatRole, b: FlatRole) => ROLE_FIELDS.filter((f) => a[f] === b[f]).length;

/** Pairs each true role with the closest unused parsed role, by company and dates first. */
function scoreRoles(truth: Experience[], parsed: Experience[]): Tally {
  const unused = flatten(parsed);
  const closeness = (a: FlatRole, b: FlatRole) =>
    matching(a, b) + (a.company === b.company ? 1 : 0) + (a.startDate === b.startDate ? 1 : 0);
  let right = 0;
  for (const role of flatten(truth)) {
    const best = [...unused].sort((a, b) => closeness(role, b) - closeness(role, a))[0];
    if (!best) continue;
    unused.splice(unused.indexOf(best), 1);
    right += matching(role, best);
  }
  return { right, total: flatten(truth).length * ROLE_FIELDS.length };
}

function tally(pairs: [unknown, unknown][]): Tally {
  return { right: pairs.filter(([a, b]) => isDeepStrictEqual(a, b)).length, total: pairs.length };
}

export function score(truth: Resume, parsed: Resume): Score {
  const roleCountExact = flatten(truth.experience).length === flatten(parsed.experience).length;
  const roleFields = scoreRoles(truth.experience, parsed.experience);
  const basics = tally((['name', 'email', 'phone', 'links'] as const).map((f) => [truth.basics[f], parsed.basics[f]]));
  const education = tally(truth.education.flatMap((e, i) =>
    (['institution', 'degree', 'startDate', 'endDate'] as const).map((f): [unknown, unknown] => [e[f], parsed.education[i]?.[f]])));
  const shared = truth.skills.filter((s) => parsed.skills.includes(s)).length;
  const union = new Set([...truth.skills, ...parsed.skills]).size;
  const skills = union ? shared / union : 1;

  const complete = [roleFields, basics, education].every((t) => t.right === t.total);
  const fullyRight = roleCountExact && complete && skills === 1 && truth.education.length === parsed.education.length;
  return { roleCountExact, roleFields, basics, education, skills, fullyRight };
}
