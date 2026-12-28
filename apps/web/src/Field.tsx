interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** The parser could not fill this in. */
  weak?: boolean;
  multiline?: boolean;
}

export function Field({ label, value, onChange, weak, multiline }: Props) {
  return (
    <label className={weak ? 'field weak' : 'field'}>
      <span>{label}{weak && ' (please check)'}</span>
      {multiline
        ? <textarea rows={4} value={value} onChange={(e) => onChange(e.target.value)} />
        : <input value={value} onChange={(e) => onChange(e.target.value)} />}
    </label>
  );
}

/** For lists edited as text, one item per line. */
export const toLines = (items: string[]) => items.join('\n');
/** Blank lines are kept while typing and removed on export. */
export const fromLines = (text: string) => text.split('\n');
