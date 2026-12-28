import type { Line } from './extract/line.ts';

export type SectionKind = 'experience' | 'education' | 'skills' | 'projects' | 'contact' | 'other';

export interface Sections {
  /** Lines that belong to no section: usually the name and contact details. */
  header: Line[];
  experience: Line[];
  education: Line[];
  skills: Line[];
  projects: Line[];
  contact: Line[];
  other: Line[];
}

// To support a new heading, add it here in lower case.
const HEADINGS: Record<SectionKind, string[]> = {
  experience: ['experience', 'work experience', 'professional experience', 'employment', 'employment history',
    'work history', "where i've worked", 'relevant experience', 'internships'],
  education: ['education', 'academics', 'academic background', 'qualifications'],
  skills: ['skills', 'technical skills', 'core skills', 'technologies', 'tech stack', 'what i know'],
  projects: ['projects', 'personal projects', 'side projects', 'academic projects', "things i've built"],
  contact: ['contact', 'contact details'],
  other: ['summary', 'profile', 'objective', 'certifications', 'achievements', 'awards', 'publications',
    'interests', 'languages', 'volunteering'],
};

/** The most common font size, taken as the size of body text. */
function bodySize(lines: Line[]): number {
  const counts = new Map<number, number>();
  for (const line of lines) counts.set(line.size, (counts.get(line.size) ?? 0) + line.text.length);
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;
}

export function headingKind(line: Line, body: number): SectionKind | null {
  const words = line.text.toLowerCase().replaceAll('’', "'").replace(/[:\s]+$/, '').trim();
  const looksLikeHeading = line.bold || line.size > body || line.text === line.text.toUpperCase();
  if (!looksLikeHeading || line.bullet) return null;
  const match = Object.entries(HEADINGS).find(([, names]) => names.includes(words));
  return match ? (match[0] as SectionKind) : null;
}

export function splitSections(lines: Line[]): Sections {
  const sections: Sections = { header: [], experience: [], education: [], skills: [], projects: [], contact: [], other: [] };
  const body = bodySize(lines);
  let current: keyof Sections = 'header';
  for (const line of lines) {
    const kind = headingKind(line, body);
    if (kind) {
      current = kind;
      continue;
    }
    // Much larger than body text and not a heading: the candidate's name. In a two-column resume it
    // sits after the sidebar, so it must not be read as part of the sidebar's last section.
    if (line.size >= body * 1.5) current = 'header';
    sections[current].push(line);
  }
  return sections;
}
