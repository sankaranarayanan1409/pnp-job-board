import { checkExperience, type Experience } from '@pnp/parser';

export interface Bar {
  label: string;
  dates: string;
  /** Position and width as percentages of the whole career. */
  left: number;
  width: number;
}

const DATE = /^\d{4}(-(0[1-9]|1[0-2]))?$/;

/** Months since year 0. A bare year counts from January, or to December when it ends a role. */
function toMonths(date: string, isEnd: boolean): number {
  const [year, month] = date.split('-').map(Number);
  return year * 12 + (month ? month - 1 : isEnd ? 11 : 0) + (isEnd ? 1 : 0);
}

/** One bar per role, oldest first. A merged role shows up as one long bar where two were expected. */
export function toBars(experience: Experience[], today: Date): Bar[] {
  const now = today.getFullYear() * 12 + today.getMonth() + 1;
  const roles = experience
    .flatMap((job) => job.roles.map((role) => ({ ...role, company: job.company })))
    // Skip roles whose dates are still being typed.
    .filter((r) => DATE.test(r.startDate) && (r.endDate === null || DATE.test(r.endDate)))
    .map((r) => ({ ...r, from: toMonths(r.startDate, false), to: r.endDate ? toMonths(r.endDate, true) : now }))
    .sort((a, b) => a.from - b.from);
  if (!roles.length) return [];

  const first = roles[0].from;
  const span = Math.max(...roles.map((r) => r.to)) - first || 1;
  return roles.map((r) => ({
    label: `${r.title || 'Untitled role'}, ${r.company || 'unknown company'}`,
    dates: `${r.startDate} to ${r.endDate ?? 'now'}`,
    left: (100 * (r.from - first)) / span,
    width: Math.max((100 * (r.to - r.from)) / span, 1),
  }));
}

/** Re-checks the edited roles, so warnings go away once the candidate fixes them. */
export function liveWarnings(experience: Experience[]): string[] {
  const roleCount = experience.reduce((sum, job) => sum + job.roles.length, 0);
  return checkExperience(experience, roleCount);
}
