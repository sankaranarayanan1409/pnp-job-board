import type { Answers } from '@pnp/parser';

// The questions every application asks. Saved in this browser so they are answered once.
const KEY = 'pnp.answers';

export const emptyAnswers: Answers = { workAuthorization: [], noticePeriodDays: null, preferredLocations: [], answeredAt: null };

export function loadAnswers(): Answers {
  try {
    const saved = localStorage.getItem(KEY);
    return saved ? { ...emptyAnswers, ...JSON.parse(saved) } : emptyAnswers;
  } catch {
    // Storage can be blocked, for example in private windows.
    return emptyAnswers;
  }
}

export function saveAnswers(answers: Answers): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(answers));
  } catch {
    // The answers still go into this export. They just will not be remembered.
  }
}

/** YYYY-MM-DD in the candidate's own time zone. */
export function today(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
