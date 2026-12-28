// HTML templates for the two PDF layouts. Fixture text is our own, so it is not escaped.
import type { Experience } from '../../packages/parser/src/types.ts';
import type { Fixture } from '../fixtures/index.ts';
import { companyLabel, dateRange } from './format.ts';

const STYLE = `<style>
  body { font-family: Helvetica, Arial, sans-serif; font-size: 10.5pt; margin: 0; }
  h1 { font-size: 22pt; margin: 0 0 4px; }
  h2 { font-size: 13pt; text-transform: uppercase; border-bottom: 1px solid #000; margin: 12px 0 6px; }
  p { margin: 2px 0; }
  ul { margin: 3px 0 6px; padding-left: 18px; }
  .row { display: flex; justify-content: space-between; gap: 16px; }
  .columns { display: flex; gap: 28px; }
  aside { width: 28%; } main { width: 72%; }
</style>`;

const bullets = (items: string[]) => (items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '');
const row = (left: string, right: string) => `<div class="row"><span>${left}</span><span>${right}</span></div>`;
const section = (title: string, body: string) => (body ? `<h2>${title}</h2>${body}` : '');
const years = (start: string | null, end: string | null) => `${start} – ${end}`;

function jakeJob(job: Experience, fixture: Fixture): string {
  const name = companyLabel(job.company, job.formerNames);
  if (fixture.groupRoles) {
    const roles = job.roles.map((r) => row(`<b>${r.title}</b>`, dateRange(r, fixture)) + bullets(r.highlights));
    return row(`<b>${name}</b>`, job.roles[0].location) + roles.join('');
  }
  return job.roles
    .map((r) => row(`<b>${r.title}</b>`, dateRange(r, fixture)) + row(`<i>${name}</i>`, r.location) + bullets(r.highlights))
    .join('');
}

function jake(fixture: Fixture): string {
  const { basics, experience, education, skills, projects } = fixture.resume;
  return `${STYLE}
    <div style="text-align:center"><h1>${basics.name}</h1>
    <p>${[basics.phone, basics.email, basics.location, ...basics.links].join(' | ')}</p></div>
    ${section('Education', education.map((e) =>
      row(`<b>${e.institution}</b>`, years(e.startDate, e.endDate)) +
      `<p>${e.degree} in ${e.field}${e.score ? `, CGPA: ${e.score}` : ''}</p>`).join(''))}
    ${section(fixture.experienceHeading, experience.map((job) => jakeJob(job, fixture)).join(''))}
    ${section('Projects', projects.map((p) => `<p><b>${p.name}</b></p>${bullets(p.highlights)}`).join(''))}
    ${section('Technical Skills', `<p>Tools: ${skills.join(', ')}</p>`)}`;
}

function twoColumn(fixture: Fixture): string {
  const { basics, experience, education, skills, projects } = fixture.resume;
  const jobs = experience.map((job) =>
    `<p><b>${companyLabel(job.company, job.formerNames)}</b></p>` +
    job.roles.map((r) => `<p>${r.title}</p><p>${dateRange(r, fixture)} | ${r.location}</p>${bullets(r.highlights)}`).join(''));
  return `${STYLE}<div class="columns">
    <aside>
      ${section('Contact', [basics.phone, basics.email, basics.location, ...basics.links.map((l) => l.replace('https://', ''))]
        .map((line) => `<p style="font-size:8.5pt">${line}</p>`).join(''))}
      ${section('Skills', skills.map((s) => `<p>${s}</p>`).join(''))}
      ${section('Education', education.map((e) =>
        `<p><b>${e.institution}</b></p><p>${e.degree} in ${e.field}</p><p>${years(e.startDate, e.endDate)}</p>` +
        (e.score ? `<p>CGPA: ${e.score}</p>` : '')).join(''))}
    </aside>
    <main>
      <h1>${basics.name}</h1>
      ${section(fixture.experienceHeading, jobs.join(''))}
      ${section('Projects', projects.map((p) => `<p><b>${p.name}</b></p>${bullets(p.highlights)}`).join(''))}
    </main></div>`;
}

export function toHtml(fixture: Fixture): string {
  return fixture.layout === 'two-column' ? twoColumn(fixture) : jake(fixture);
}
