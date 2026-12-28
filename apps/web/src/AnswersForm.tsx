import type { Answers } from '@pnp/parser';
import { Field, fromLines, toLines } from './Field.tsx';

export function AnswersForm({ answers, onChange }: { answers: Answers; onChange: (answers: Answers) => void }) {
  const rows = answers.workAuthorization;
  const setRow = (i: number, row: Answers['workAuthorization'][number]) =>
    onChange({ ...answers, workAuthorization: rows.map((old, j) => (j === i ? row : old)) });

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <h2>Questions you only answer once</h2>
      <p>Saved in this browser and added to your package.{answers.answeredAt && ` Last updated ${answers.answeredAt}.`}</p>

      {rows.map((row, i) => (
        <fieldset key={i}>
          <legend>Work authorization</legend>
          <Field label="Country" value={row.country} onChange={(country) => setRow(i, { ...row, country })} />
          <label><input type="checkbox" checked={row.authorized} onChange={(e) => setRow(i, { ...row, authorized: e.target.checked })} /> I am authorized to work there</label>
          <label><input type="checkbox" checked={row.needsSponsorship} onChange={(e) => setRow(i, { ...row, needsSponsorship: e.target.checked })} /> I need visa sponsorship</label>
          <button type="button" onClick={() => onChange({ ...answers, workAuthorization: rows.filter((_, j) => j !== i) })}>Remove country</button>
        </fieldset>
      ))}
      <button type="button" onClick={() => onChange({ ...answers, workAuthorization: [...rows, { country: '', authorized: false, needsSponsorship: false }] })}>Add a country</button>

      <Field
        label="Notice period in days"
        value={answers.noticePeriodDays?.toString() ?? ''}
        onChange={(v) => {
          const digits = v.replace(/\D/g, '');
          onChange({ ...answers, noticePeriodDays: digits ? Number(digits) : null });
        }}
      />
      <Field multiline label="Preferred locations, one per line" value={toLines(answers.preferredLocations)} onChange={(v) => onChange({ ...answers, preferredLocations: fromLines(v) })} />
    </form>
  );
}
