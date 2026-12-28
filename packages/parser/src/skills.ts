import type { Line } from './extract/line.ts';

export function parseSkills(lines: Line[]): string[] {
  const skills = lines.flatMap((line) =>
    line.text
      .replace(/^[•●▪◦‣*–-]\s*/, '')
      // "Languages: Java, Go" lists Java and Go.
      .replace(/^[^:,]{1,30}:\s*/, '')
      // Commas inside brackets, as in "AWS (EC2, S3)", do not split.
      .split(/[,;|•·\t](?![^(]*\))/)
      .map((s) => s.trim().replace(/\.$/, ''))
      .filter(Boolean),
  );
  return [...new Set(skills)];
}
