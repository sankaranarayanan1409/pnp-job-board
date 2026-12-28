import { isLocation } from './classify.ts';
import { findDateRanges } from './dates.ts';
import type { Line } from './extract/line.ts';
import type { Education } from './types.ts';

const INSTITUTION = /\b(institute|university|college|school|academy|vidyalaya|IIT|NIT|BITS|IIIT)\b/i;
const DEGREE = /^(B\.?\s?Tech|B\.?E\.?|B\.?Sc\.?|B\.?Com\.?|BCA|M\.?\s?Tech|M\.?E\.|M\.?Sc\.?|MCA|MBA|Ph\.?D\.?|Bachelor of \w+|Master of \w+|Diploma|Class X(?:II)?)(?:\s+(?:in|of)\s+|\s*[-,–]\s*|\s+|$)([^,|(\t]*)/i;
const SCORE = /(?:CGPA|GPA|Percentage|Score)\s*:?\s*(\d[\d.]*(?:\s*\/\s*\d+)?\s*%?)/i;

export function parseEducation(lines: Line[]): Education[] {
  const entries: Education[] = [];
  let previousWasInstitution = false;
  for (const line of lines) {
    let text = line.text;
    const range = findDateRanges(text)[0];
    if (range) text = text.replace(range.match, '');
    const score = text.match(SCORE);
    if (score) text = text.replace(score[0], '');
    const parts = text.split(/\t|\s\|\s/).map((p) => p.replace(/^[\s,]+|[\s,]+$/g, '')).filter(Boolean);
    const degree = parts.map((p) => p.match(DEGREE)).find(Boolean);
    const institution = parts.find((p) => INSTITUTION.test(p) && !DEGREE.test(p));
    const last = entries.at(-1);

    // A long name in a narrow sidebar wraps onto a second bold line.
    if (previousWasInstitution && last && line.bold && !degree && !range && parts.length === 1 && !isLocation(parts[0])) {
      last.institution += ` ${parts[0]}`;
      continue;
    }
    previousWasInstitution = Boolean(institution);

    if (institution || !last) {
      entries.push({ institution: institution ?? '', degree: '', field: '', startDate: null, endDate: null, score: '' });
    }
    const entry = entries.at(-1)!;
    if (degree) {
      entry.degree = degree[1].trim();
      entry.field = degree[2].trim();
    }
    if (score) entry.score = score[1].trim();
    if (range) {
      entry.startDate = range.start;
      entry.endDate = range.end;
    } else {
      // A lone year is the year of graduation.
      const year = !degree && !institution ? text.match(/\b(19|20)\d{2}\b/)?.[0] : undefined;
      if (year) entry.endDate = year;
    }
  }
  return entries.filter((e) => e.institution || e.degree);
}
