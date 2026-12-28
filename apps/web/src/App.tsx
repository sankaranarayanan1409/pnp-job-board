import { parseResume, type Answers, type ParseResult, type Resume } from '@pnp/parser';
import { useState } from 'react';
import { loadAnswers, saveAnswers, today } from './answers.ts';
import { AnswersForm } from './AnswersForm.tsx';
import { buildPackage, zipPackage } from './package.ts';
import { ReviewForm } from './ReviewForm.tsx';
import { Timeline } from './Timeline.tsx';
import { liveWarnings } from './timeline.ts';

export function App() {
  const [result, setResult] = useState<ParseResult | null>(null);
  const [resume, setResume] = useState<Resume | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [exportError, setExportError] = useState('');
  const [answers, setAnswers] = useState(loadAnswers);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function open(file: File) {
    setError('');
    setExportError('');
    setFile(file);
    setResult(null);
    setResume(null);
    setBusy(true);
    try {
      const parsed = await parseResume(new Uint8Array(await file.arrayBuffer()), file.name);
      setResult(parsed);
      // `result` keeps what the parser said; `resume` is what the candidate edits.
      setResume(structuredClone(parsed.resume));
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'Could not read this file.');
    } finally {
      setBusy(false);
    }
  }

  function update(change: (draft: Resume) => void) {
    setResume((current) => {
      const draft = structuredClone(current!);
      change(draft);
      return draft;
    });
  }

  function updateAnswers(next: Answers) {
    const dated = { ...next, answeredAt: today() };
    setAnswers(dated);
    saveAnswers(dated);
  }

  async function download() {
    setExportError('');
    try {
      const pkg = await buildPackage({ parsed: result!.resume, edited: resume!, answers, file: file! });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(await zipPackage(pkg, file!));
      link.download = 'candidate-package.zip';
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (e) {
      console.error(e);
      setExportError(e instanceof Error ? e.message : 'Could not build the package.');
    }
  }

  // Warnings about the file itself stay. Role checks are re-run on the edited roles, so they clear once fixed.
  const fileWarnings = result?.warnings.filter((w) => !liveWarnings(result.resume.experience).includes(w)) ?? [];

  return (
    <main>
      <h1>Resume to candidate package</h1>
      <p>Your resume is read in this browser. It is not uploaded anywhere.</p>
      <label>
        Choose a PDF or DOCX resume
        <input type="file" accept=".pdf,.docx" disabled={busy} onChange={(e) => e.target.files?.[0] && open(e.target.files[0])} />
      </label>
      {busy && <p>Reading…</p>}
      {error && <p className="warning" role="alert">{error}</p>}
      {result && resume && (
        <>
          {[...fileWarnings, ...liveWarnings(resume.experience)].map((w) => <p className="warning" key={w}>{w}</p>)}
          <h2>Your roles</h2>
          <p>Check there is one bar for each role you have held.</p>
          <Timeline experience={resume.experience} />
          <ReviewForm resume={resume} weakFields={result.weakFields} update={update} />
          <AnswersForm answers={answers} onChange={updateAnswers} />
          {exportError && <p className="warning" role="alert">{exportError}</p>}
          <button type="button" onClick={download}>Download candidate-package.zip</button>
        </>
      )}
    </main>
  );
}
