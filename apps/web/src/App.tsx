import { parseResume, type ParseResult, type Resume } from '@pnp/parser';
import { useState } from 'react';
import { ReviewForm } from './ReviewForm.tsx';

export function App() {
  const [result, setResult] = useState<ParseResult | null>(null);
  const [resume, setResume] = useState<Resume | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function open(file: File) {
    setError('');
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
          {result.warnings.map((w) => <p className="warning" key={w}>{w}</p>)}
          <ReviewForm resume={resume} weakFields={result.weakFields} update={update} />
        </>
      )}
    </main>
  );
}
