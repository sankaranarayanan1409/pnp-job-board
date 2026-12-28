import type { Line } from './extract/line.ts';
import type { Project } from './types.ts';

const URL_PATTERN = /(?:https?:\/\/|github\.com\/)[^\s|]+/;

export function parseProjects(lines: Line[]): Project[] {
  const margin = Math.min(...lines.map((l) => l.x));
  const projects: Project[] = [];
  for (const line of lines) {
    const bullet = line.bullet || /^[•●▪◦‣*-]\s/.test(line.text) || line.x > margin + 6;
    const current = projects.at(-1);
    if (bullet) {
      current?.highlights.push(line.text.replace(/^[•●▪◦‣*-]\s*/, ''));
      continue;
    }
    const url = line.text.match(URL_PATTERN)?.[0] ?? null;
    const name = line.text.split(/\t|\s\|\s/)[0].replace(url ?? '', '').trim();
    if (name) projects.push({ name, url: url && !url.startsWith('http') ? `https://${url}` : url, highlights: [] });
    else if (current) current.url = url;
  }
  return projects;
}
