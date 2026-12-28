import type { Experience } from '@pnp/parser';
import { toBars } from './timeline.ts';

export function Timeline({ experience }: { experience: Experience[] }) {
  return (
    <ol className="timeline">
      {toBars(experience, new Date()).map((bar, i) => (
        <li key={i}>
          <span>{bar.label} ({bar.dates})</span>
          <div className="track"><div className="bar" style={{ marginLeft: `${bar.left}%`, width: `${bar.width}%` }} /></div>
        </li>
      ))}
    </ol>
  );
}
