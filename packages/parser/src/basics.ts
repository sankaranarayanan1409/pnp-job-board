import { isLocation } from './classify.ts';
import type { Line } from './extract/line.ts';
import { headingKind, type Sections } from './sections.ts';
import type { Basics } from './types.ts';

const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/;
// At least 10 digits, with the spaces, dashes and brackets people put between them.
const PHONE = /\+?\(?\d(?:[\s().-]{0,2}\d){9,13}/;
const LINK = /(?:https?:\/\/[^\s|,]+|(?<![@\w.])(?:www\.)?(?:github\.com|gitlab\.com|linkedin\.com)\/[^\s|,]+)/gi;

export function parseBasics(lines: Line[], sections: Sections): Basics {
  const contact = [...sections.header, ...sections.contact].map((l) => l.text);
  const all = lines.map((l) => l.text).join('\n');
  const find = (pattern: RegExp) => contact.join('\n').match(pattern)?.[0] ?? all.match(pattern)?.[0] ?? '';

  // The name is the largest line on the first page that is not a section heading.
  const firstPage = lines.filter((l) => l.page === 1 && !headingKind(l, 0));
  const name = firstPage.reduce((best, l) => (l.size > best.size ? l : best), firstPage[0])?.text ?? '';

  const links = [...new Set(contact.join('\n').match(LINK) ?? [])].map((l) => (l.startsWith('http') ? l : `https://${l}`));
  const location = contact.flatMap((text) => text.split(/\t|\|/)).map((p) => p.trim()).find(isLocation) ?? '';

  return { name: name.split(/\t|\|/)[0].trim(), email: find(EMAIL), phone: find(PHONE).trim(), location, links };
}
