import { parseResume, type ParseResult } from '@pnp/parser';
import { useState } from 'react';

export function App() {
  const [result, setResult] = useState<ParseResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function open(file: File) {
    setError('');
    setResult(null);
    setBusy(true);
    try {
      setResult(await parseResume(new Uint8Array(await file.arrayBuffer()), file.name));
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'Could not read this file.');
    } finally {
      setBusy(false);
    }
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
      {result && (
        <>
          {result.warnings.map((w) => <p className="warning" key={w}>{w}</p>)}
          <pre>{JSON.stringify(result.resume, null, 2)}</pre>
        </>
      )}
    </main>
  );
}
