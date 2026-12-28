import { parseBasics } from './basics.ts';
import { parseEducation } from './education.ts';
import { parseExperience } from './experience.ts';
import { extractDocx } from './extract/docx.ts';
import type { Line } from './extract/line.ts';
import { extractPdf } from './extract/pdf.ts';
import { parseProjects } from './projects.ts';
import { splitSections } from './sections.ts';
import { parseSkills } from './skills.ts';
import type { Resume } from './types.ts';

export interface ParseResult {
  resume: Resume;
  warnings: string[];
  /** Fields the parser could not fill, as paths such as "experience[0].roles[1].title". */
  weakFields: string[];
}

function findWeakFields({ basics, experience }: Resume): string[] {
  const weak: string[] = [];
  for (const key of ['name', 'email', 'phone'] as const) if (!basics[key]) weak.push(`basics.${key}`);
  experience.forEach((job, i) => {
    if (!job.company) weak.push(`experience[${i}].company`);
    job.roles.forEach((role, j) => {
      if (!role.title) weak.push(`experience[${i}].roles[${j}].title`);
    });
  });
  return weak;
}

export function parseLines(lines: Line[]): ParseResult {
  const sections = splitSections(lines);
  const { experience, warnings } = parseExperience(sections.experience);
  const resume: Resume = {
    basics: parseBasics(lines, sections),
    experience,
    education: parseEducation(sections.education),
    skills: parseSkills(sections.skills),
    projects: parseProjects(sections.projects),
  };
  if (!sections.experience.length) warnings.push('No experience section found. Add your roles by hand if you have any.');
  return { resume, warnings, weakFields: findWeakFields(resume) };
}

export async function parseResume(data: Uint8Array, fileName: string): Promise<ParseResult> {
  const extension = fileName.toLowerCase().split('.').pop();
  if (extension === 'pdf') return parseLines(await extractPdf(data));
  if (extension === 'docx') return parseLines(await extractDocx(data));
  throw new Error('Only PDF and DOCX files are supported.');
}
