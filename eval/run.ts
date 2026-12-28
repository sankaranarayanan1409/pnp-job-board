// Parses every rendered resume, scores it and writes eval/report.md.
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { parseResume } from '../packages/parser/src/index.ts';
import { fixtures, type Fixture } from './fixtures/index.ts';
import { score, type Score, type Tally } from './score.ts';

/** A file in eval/handmade/ replaces the generated one, because real files are messier. */
function resumeFile(fixture: Fixture): URL {
  const name = `${fixture.id}.${fixture.layout === 'docx' ? 'docx' : 'pdf'}`;
  const handmade = new URL(`./handmade/${name}`, import.meta.url);
  return existsSync(handmade) ? handmade : new URL(`./out/${name}`, import.meta.url);
}

const results: { fixture: Fixture; score: Score }[] = [];
for (const fixture of fixtures) {
  const file = resumeFile(fixture);
  const { resume } = await parseResume(new Uint8Array(await readFile(file)), file.pathname);
  results.push({ fixture, score: score(fixture.resume, resume) });
}

const percent = (tallies: Tally[]) => {
  const total = tallies.reduce((sum, t) => sum + t.total, 0);
  return total ? `${((100 * tallies.reduce((sum, t) => sum + t.right, 0)) / total).toFixed(1)}%` : '-';
};

function row(label: string, group: typeof results): string {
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
const report = `# Eval report

Written by \`npm run eval\`. Do not edit by hand.

| Case | Role count exact | Role fields | Basics | Education | Projects | Skills | Fully right |
| --- | --- | --- | --- | --- | --- | --- | --- |
${[...groups].map(([label, group]) => row(label, group)).join('\n')}

Resumes with a mistake: ${failures.join(', ') || 'none'}.
`;
await writeFile(new URL('./report.md', import.meta.url), report);
console.log(report);
