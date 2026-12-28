const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// "Jan 2023", "January 2023", "Jan '23", "01/2023" or "2023".
const MONTH_NAME = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?';
const DATE = `(?:\\b${MONTH_NAME}\\s*(?:['’]\\d{2}|\\d{4})|\\b\\d{1,2}/\\d{4}|\\b(?:19|20)\\d{2})`;
const RANGE = new RegExp(`(${DATE})\\s*(?:-|–|—|\\bto\\b)\\s*(${DATE}|present\\b|current\\b|now\\b|till date\\b)`, 'gi');

export interface DateRange {
  start: string;
  /** null for "Present". */
  end: string | null;
  /** The text that was matched, so callers can cut it out of the line. */
  match: string;
}

/** "Jan '23" and "01/2023" become "2023-01". A bare year stays a year. */
export function toIsoDate(text: string): string {
  const year = text.match(/\d{4}|\d{2}$/)![0];
  const fullYear = year.length === 4 ? year : `${Number(year) > 50 ? 19 : 20}${year}`;
  const name = MONTHS.indexOf(text.slice(0, 3).toLowerCase());
  const month = name >= 0 ? name + 1 : Number(text.match(/^(\d{1,2})\//)?.[1] ?? 0);
  return month >= 1 && month <= 12 ? `${fullYear}-${String(month).padStart(2, '0')}` : fullYear;
}

export function findDateRanges(text: string): DateRange[] {
  return [...text.matchAll(RANGE)].map(([match, start, end]) => ({
    start: toIsoDate(start),
    end: /^(present|current|now|till date)$/i.test(end) ? null : toIsoDate(end),
    match,
  }));
}
