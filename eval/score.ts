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
  projects: Tally;
  /** Shared skills divided by all skills in either list. 1 is a perfect match. */
  skills: number;
  fullyRight: boolean;
}

const flatten = (experience: Experience[]) =>
  experience.flatMap((job) => job.roles.map((role) => ({ ...role, company: job.company, formerNames: job.formerNames })));
type FlatRole = ReturnType<typeof flatten>[number];
const ROLE_FIELDS = ['company', 'formerNames', 'title', 'startDate', 'endDate', 'location', 'highlights'] as const;

const matching = (a: FlatRole, b: FlatRole) => ROLE_FIELDS.filter((f) => isDeepStrictEqual(a[f], b[f])).length;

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

/** Compares lists entry by entry. A missing entry and an extra one both count against the score. */
function tallyEntries<T>(truth: T[], parsed: T[], fields: (keyof T)[]): Tally {
  const length = Math.max(truth.length, parsed.length);
  const pairs = Array.from({ length }, (_, i) => fields.map((f): [unknown, unknown] => [truth[i]?.[f], parsed[i]?.[f]]));
  return tally(pairs.flat());
}

export function score(truth: Resume, parsed: Resume): Score {
  const roleCountExact = flatten(truth.experience).length === flatten(parsed.experience).length;
  const roleFields = scoreRoles(truth.experience, parsed.experience);
  const basics = tally((['name', 'email', 'phone', 'location', 'links'] as const).map((f) => [truth.basics[f], parsed.basics[f]]));
  const education = tallyEntries(truth.education, parsed.education, ['institution', 'degree', 'field', 'startDate', 'endDate', 'score']);
  const projects = tallyEntries(truth.projects, parsed.projects, ['name', 'url', 'highlights']);
  const shared = truth.skills.filter((s) => parsed.skills.includes(s)).length;
  const union = new Set([...truth.skills, ...parsed.skills]).size;
  const skills = union ? shared / union : 1;

  const complete = [roleFields, basics, education, projects].every((t) => t.right === t.total);
  const fullyRight = roleCountExact && complete && skills === 1;
  return { roleCountExact, roleFields, basics, education, projects, skills, fullyRight };
}
