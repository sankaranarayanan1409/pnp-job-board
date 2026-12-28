import { readFile } from 'node:fs/promises';
import { expect, test } from 'vitest';
import { testFixtures as fixtures } from '../../../eval/fixtures/index.ts';
import { parseEducation } from '../src/education.ts';
import { extractDocx } from '../src/extract/docx.ts';
import { extractPdf } from '../src/extract/pdf.ts';
import { parseProjects } from '../src/projects.ts';
import { splitSections } from '../src/sections.ts';
import { parseSkills } from '../src/skills.ts';

test.each(fixtures)('$id: reads education, skills and projects', async (fixture) => {
  const type = fixture.layout === 'docx' ? 'docx' : 'pdf';
  const data = await readFile(new URL(`../../../eval/out/${fixture.id}.${type}`, import.meta.url));
  const sections = splitSections(await (type === 'pdf' ? extractPdf(data) : extractDocx(data)));
  expect(parseEducation(sections.education)).toEqual(fixture.resume.education);
  expect(parseSkills(sections.skills)).toEqual(fixture.resume.skills);
  expect(parseProjects(sections.projects)).toEqual(fixture.resume.projects);
});

test('keeps a bracketed list as one skill', () => {
  const line = { text: 'Cloud: AWS (EC2, S3), GCP', page: 1, x: 0, size: 10, bold: false, bullet: false };
  expect(parseSkills([line])).toEqual(['AWS (EC2, S3)', 'GCP']);
});
