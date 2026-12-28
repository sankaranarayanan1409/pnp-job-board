import { readFile } from 'node:fs/promises';
import { expect, test } from 'vitest';
import { testFixtures as fixtures } from '../../../eval/fixtures/index.ts';
import { checkExperience, parseExperience } from '../src/experience.ts';
import { extractDocx } from '../src/extract/docx.ts';
import { extractPdf } from '../src/extract/pdf.ts';
import { splitSections } from '../src/sections.ts';

async function parse(id: string, type: 'pdf' | 'docx') {
  const data = await readFile(new URL(`../../../eval/out/${id}.${type}`, import.meta.url));
  const lines = await (type === 'pdf' ? extractPdf(data) : extractDocx(data));
  return parseExperience(splitSections(lines).experience);
}

test.each(fixtures)('$id: every role comes out separate, under the right company', async (fixture) => {
  const { experience } = await parse(fixture.id, fixture.layout === 'docx' ? 'docx' : 'pdf');
  const shape = (jobs: typeof experience) =>
    jobs.map((j) => [j.company, j.roles.map((r) => [r.title, r.startDate, r.endDate])]);
  expect(shape(experience)).toEqual(shape(fixture.resume.experience));
});

test('warns when a date range did not become a role', () => {
  expect(checkExperience([], 1)).toEqual([expect.stringContaining('1 date ranges')]);
});

test('a promotion in the same month is not an overlap', () => {
  const role = { title: 'Engineer', location: '', highlights: [] };
  const roles = [{ ...role, startDate: '2022-01', endDate: '2023-04' }, { ...role, startDate: '2023-04', endDate: null }];
  expect(checkExperience([{ company: 'Acme', formerNames: [], roles }], 2)).toEqual([]);
});

const line = (text: string) => ({ text, page: 1, x: 0, size: 10, bold: false, bullet: false });
const firstRole = ['Software Engineer\tJan 2022 – Present', 'Northwind Freight\tPune', '• Built things.'];

test.each([
  ['a company that reads as a location', ['Developer\t2019 – 2021', 'Acme, IN']],
  ['a company line that reads as a bullet', ['Developer\t2019 – 2021', '- Contoso Labs']],
  ['a role grouped under the company above', ['Developer\t2019 – 2021']],
])('says so when it carries a company over: %s', (_, rest) => {
  const { warnings } = parseExperience([...firstRole, ...rest].map(line));
  expect(warnings).toEqual([expect.stringContaining('Developer (2019 to 2021)')]);
});

test('warns when title and company look swapped', () => {
  const { warnings } = parseExperience(['Architect Design Studio', 'Software Engineer\t2019 – 2021'].map(line));
  expect(warnings).toEqual([expect.stringContaining('looks like a job title')]);
});
