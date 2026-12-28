import { expect, test } from 'vitest';
import example from '../../../packages/parser/examples/promoted-at-one-company.json' with { type: 'json' };
import { buildPackage, changedPaths, zipPackage } from '../src/package.ts';

const { basics, experience, education, skills, projects, answers } = example;
const resume = { basics, experience, education, skills, projects };
const file = new File(['resume'], 'resume.pdf');

test('records which fields the candidate changed', async () => {
  const edited = structuredClone(resume);
  edited.experience[0].roles[1].startDate = '2022-08';
  edited.skills.push('  ');
  const pkg = await buildPackage({ parsed: resume, edited, answers, file });
  expect(pkg.provenance.editedByCandidate).toEqual(['experience[0].roles[1].startDate']);
  expect(pkg.skills).toEqual(resume.skills);
  expect((await zipPackage(pkg, file)).size).toBeGreaterThan(0);
});

test('refuses to export a badly formed date', async () => {
  const edited = structuredClone(resume);
  edited.experience[0].roles[0].startDate = 'April 2024';
  await expect(buildPackage({ parsed: resume, edited, answers, file })).rejects.toThrow('startDate');
});

test('notices an added role', () => {
  expect(changedPaths({ roles: ['a'] }, { roles: ['a', 'b'] })).toEqual(['roles[1]']);
});
