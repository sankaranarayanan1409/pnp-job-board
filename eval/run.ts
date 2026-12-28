// Parses every rendered resume, scores it and writes eval/report.md.
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { parseResume } from '../packages/parser/src/index.ts';
import { fixtures, type Fixture } from './fixtures/index.ts';
import { holdout } from './holdout/answers.ts';
import { score, type Score, type Tally } from './score.ts';

interface Result {
  fixture: { id: string };
  score: Score;
}

const results: (Result & { fixture: Fixture })[] = [];
for (const fixture of fixtures) {
  const file = new URL(`./out/${fixture.id}.${fixture.layout === 'docx' ? 'docx' : 'pdf'}`, import.meta.url);
  const { resume } = await parseResume(new Uint8Array(await readFile(file)), file.pathname);
  results.push({ fixture, score: score(fixture.resume, resume) });
}

const percent = (tallies: Tally[]) => {
  const total = tallies.reduce((sum, t) => sum + t.total, 0);
  return total ? `${((100 * tallies.reduce((sum, t) => sum + t.right, 0)) / total).toFixed(1)}%` : '-';
};

// Hand-typed resumes the parser was never tuned on. Only the ones that exist are scored.
const heldOut: Result[] = [];
for (const { id, resume: truth } of holdout) {
  const file = ['pdf', 'docx'].map((type) => new URL(`./holdout/${id}.${type}`, import.meta.url)).find((url) => existsSync(url));
  if (!file) continue;
  const { resume } = await parseResume(new Uint8Array(await readFile(file)), file.pathname);
  heldOut.push({ fixture: { id }, score: score(truth, resume) });
}

function row(label: string, group: Result[]): string {
  const scores = group.map((r) => r.score);
  const count = (pick: (s: Score) => boolean) => `${scores.filter(pick).length}/${scores.length}`;
  const skills = (100 * scores.reduce((sum, s) => sum + s.skills, 0)) / scores.length;
  return `| ${label} | ${count((s) => s.roleCountExact)} | ${percent(scores.map((s) => s.roleFields))} | ` +
    `${percent(scores.map((s) => s.basics))} | ${percent(scores.map((s) => s.education))} | ` +
    `${percent(scores.map((s) => s.projects))} | ${skills.toFixed(1)}% | ` +
    `${count((s) => s.fullyRight)} |`;
}

const groups = new Map<string, typeof results>([['All', results]]);
for (const result of results) {
  for (const label of [result.fixture.layout, ...result.fixture.cases]) {
    groups.set(label, [...(groups.get(label) ?? []), result]);
  }
}

const failures = results.filter((r) => !r.score.fullyRight).map((r) => r.fixture.id);
const header = `| Case | Role count exact | Role fields | Basics | Education | Projects | Skills | Fully right |
| --- | --- | --- | --- | --- | --- | --- | --- |`;
const heldOutMistakes = heldOut.filter((r) => !r.score.fullyRight).map((r) => r.fixture.id);
const heldOutSection = heldOut.length
  ? `${header}\n${row(`${heldOut.length} of ${holdout.length} typed`, heldOut)}\n\nResumes with a mistake: ${heldOutMistakes.join(', ') || 'none'}.`
  : 'Not measured yet: no files in `eval/holdout/`. See the README there.';

const report = `# Eval report

Written by \`npm run eval\`. Do not edit by hand.

## Tuning set

Parser rules were changed to pass these, so read the numbers as optimistic.

${header}
${[...groups].map(([label, group]) => row(label, group)).join('\n')}

Resumes with a mistake: ${failures.join(', ') || 'none'}.

## Held-out set

${heldOutSection}
`;
await writeFile(new URL('./report.md', import.meta.url), report);
console.log(report);
