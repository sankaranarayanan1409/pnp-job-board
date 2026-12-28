import type { Resume, Role } from '@pnp/parser';
import { Field, fromLines, toLines } from './Field.tsx';

interface Props {
  resume: Resume;
  weakFields: string[];
  /** Applies a change to a copy of the resume. */
  update: (change: (draft: Resume) => void) => void;
}

const newRole = (): Role => ({ title: '', startDate: '', endDate: null, location: '', highlights: [] });

export function ReviewForm({ resume, weakFields, update }: Props) {
  const weak = (path: string) => weakFields.includes(path);
  const { basics, experience, education, skills, projects } = resume;

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <h2>Contact</h2>
      {(['name', 'email', 'phone', 'location'] as const).map((key) => (
        <Field key={key} label={key} value={basics[key]} weak={weak(`basics.${key}`)} onChange={(v) => update((d) => { d.basics[key] = v; })} />
      ))}
      <Field multiline label="Links, one per line" value={toLines(basics.links)} onChange={(v) => update((d) => { d.basics.links = fromLines(v); })} />

      <h2>Experience</h2>
      <p>Each role has its own dates. Dates look like 2023-04, or 2023. Leave the end empty for your current role.</p>
      {experience.map((job, i) => (
        <fieldset key={i}>
          <legend>{job.company || 'Company'}</legend>
          <Field label="Company" value={job.company} weak={weak(`experience[${i}].company`)} onChange={(v) => update((d) => { d.experience[i].company = v; })} />
          <Field multiline label="Former names, one per line" value={toLines(job.formerNames)} onChange={(v) => update((d) => { d.experience[i].formerNames = fromLines(v); })} />
          {job.roles.map((role, j) => {
            const set = (change: (r: Role) => void) => update((d) => change(d.experience[i].roles[j]));
            return (
              <fieldset key={j}>
                <legend>Role {j + 1}</legend>
                <Field label="Title" value={role.title} weak={weak(`experience[${i}].roles[${j}].title`)} onChange={(v) => set((r) => { r.title = v; })} />
                <Field label="Start" value={role.startDate} onChange={(v) => set((r) => { r.startDate = v; })} />
                <Field label="End" value={role.endDate ?? ''} onChange={(v) => set((r) => { r.endDate = v || null; })} />
                <Field label="Location" value={role.location} onChange={(v) => set((r) => { r.location = v; })} />
                <Field multiline label="Highlights, one per line" value={toLines(role.highlights)} onChange={(v) => set((r) => { r.highlights = fromLines(v); })} />
                <button type="button" onClick={() => update((d) => {
                  d.experience[i].roles.splice(j, 1);
                  if (!d.experience[i].roles.length) d.experience.splice(i, 1);
                })}>Remove role</button>
                <button type="button" onClick={() => update((d) => {
                  // For a role filed under the wrong company: give it its own entry, then type the name.
                  const [moved] = d.experience[i].roles.splice(j, 1);
                  if (!d.experience[i].roles.length) d.experience.splice(i, 1);
                  d.experience.push({ company: '', formerNames: [], roles: [moved] });
                })}>Move to a different company</button>
              </fieldset>
            );
          })}
          <button type="button" onClick={() => update((d) => { d.experience[i].roles.push(newRole()); })}>Add a role at this company</button>
        </fieldset>
      ))}
      <button type="button" onClick={() => update((d) => { d.experience.push({ company: '', formerNames: [], roles: [newRole()] }); })}>Add a company</button>

      <h2>Education</h2>
      {education.map((entry, i) => (
        <fieldset key={i}>
          <legend>{entry.institution || 'Education'}</legend>
          {(['institution', 'degree', 'field', 'score'] as const).map((key) => (
            <Field key={key} label={key} value={entry[key]} onChange={(v) => update((d) => { d.education[i][key] = v; })} />
          ))}
          {(['startDate', 'endDate'] as const).map((key) => (
            <Field key={key} label={key === 'startDate' ? 'Start' : 'End'} value={entry[key] ?? ''} onChange={(v) => update((d) => { d.education[i][key] = v || null; })} />
          ))}
        </fieldset>
      ))}

      <h2>Skills</h2>
      <Field multiline label="One per line" value={toLines(skills)} onChange={(v) => update((d) => { d.skills = fromLines(v); })} />

      <h2>Projects</h2>
      {projects.map((item, i) => (
        <fieldset key={i}>
          <legend>{item.name || 'Project'}</legend>
          <Field label="Name" value={item.name} onChange={(v) => update((d) => { d.projects[i].name = v; })} />
          <Field label="Link" value={item.url ?? ''} onChange={(v) => update((d) => { d.projects[i].url = v || null; })} />
          <Field multiline label="Highlights, one per line" value={toLines(item.highlights)} onChange={(v) => update((d) => { d.projects[i].highlights = fromLines(v); })} />
        </fieldset>
      ))}
    </form>
  );
}
