import { isLocation, isTitle } from './classify.ts';
import { findDateRanges, type DateRange } from './dates.ts';
import type { Line } from './extract/line.ts';
import type { Experience, Role } from './types.ts';

const BULLET = /^[•●▪◦‣*–-]\s*/;

interface Header {
  title: string;
  company: string;
  formerNames: string[];
  location: string;
}

interface Draft {
  header: Header;
  range: DateRange;
  highlights: string[];
}

/** Splits one header line into its parts: "Engineer | Acme | Pune" or "Acme<tab>Pune". */
function fragments(text: string): string[] {
  const parts = text.split(/\t|\s\|\s|\s[–—-]\s|\s@\s|,\s/).map((p) => p.replace(/^[\s|,–—-]+|[\s|,–—-]+$/g, ''));
  const joined: string[] = [];
  for (const part of parts.filter(Boolean)) {
    // "Pune, IN" and "Acme, Inc." are one thing, not two.
    if (joined.length && /^([A-Z]{2}|India|Inc\.?|Ltd\.?|LLC)$/.test(part)) joined[joined.length - 1] += `, ${part}`;
    else joined.push(part);
  }
  return joined;
}

function readHeader(lines: string[]): Header {
  const header: Header = { title: '', company: '', formerNames: [], location: '' };
  const unknown: string[] = [];
  for (const line of lines) {
    const former = line.match(/\((?:formerly|previously)\s+([^)]+)\)/i);
    if (former) header.formerNames.push(...former[1].split(',').map((n) => n.trim()));
    for (const part of fragments(former ? line.replace(former[0], '') : line)) {
      if (isLocation(part)) header.location ||= part;
      else if (isTitle(part) && !header.title) header.title = part;
      else unknown.push(part);
    }
  }
  // With no title word anywhere, take "Title, Company" order.
  if (!header.title && unknown.length > 1) header.title = unknown.shift()!;
  header.company = unknown[0] ?? '';
  return header;
}

/** True if this line supplies something the role's header is still missing. */
function completes(draft: Draft, line: string): boolean {
  const found = readHeader([line]);
  return Boolean(
    (found.title && !draft.header.title) || (found.company && !draft.header.company) || (found.location && !draft.header.location),
  );
}

/** One date range starts one role. Two ranges are never folded into one. */
function readRoles(lines: Line[]): Draft[] {
  const margin = Math.min(...lines.map((l) => l.x));
  const drafts: Draft[] = [];
  const rawHeaders = new Map<Draft, string[]>();
  let pending: string[] = [];

  for (const line of lines) {
    const current = drafts.at(-1);
    const marked = line.bullet || BULLET.test(line.text);
    const indented = line.x > margin + 6;

    if (marked || indented) {
      if (!current) continue;
      const text = line.text.replace(BULLET, '');
      const previous = current.highlights.at(-1);
      // An indented line with no bullet that carries on a sentence is a wrapped bullet.
      if (!marked && previous && !previous.endsWith('.') && /^[a-z]/.test(text)) {
        current.highlights[current.highlights.length - 1] = `${previous} ${text}`;
      } else current.highlights.push(text);
      continue;
    }

    const ranges = findDateRanges(line.text);
    if (ranges.length) {
      let rest = line.text;
      for (const range of ranges) rest = rest.replace(range.match, '');
      for (const range of ranges) {
        const headerLines = [...pending, rest];
        const draft = { header: readHeader(headerLines), range, highlights: [] };
        rawHeaders.set(draft, headerLines);
        drafts.push(draft);
      }
      pending = [];
    } else if (current && !current.highlights.length && !pending.length && completes(current, line.text)) {
      const headerLines = [...rawHeaders.get(current)!, line.text];
      rawHeaders.set(current, headerLines);
      current.header = readHeader(headerLines);
    } else {
      pending.push(line.text);
    }
  }
  return drafts;
}

const same = (a: string, b: string) => a.toLowerCase().replace(/[^a-z0-9]/g, '') === b.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Puts roles under their company. Grouping only nests: every role stays a separate role. */
function groupByCompany(drafts: Draft[]): { experience: Experience[]; carriedOver: Map<string, string[]> } {
  const experience: Experience[] = [];
  // Company -> the roles filed under it without a company line of their own.
  const carriedOver = new Map<string, string[]>();
  let previous: Header | undefined;
  for (const { header, range, highlights } of drafts) {
    // A role with no company of its own sits under the company header above it.
    const inherited = !header.company && previous;
    const company = inherited ? previous!.company : header.company;
    const formerNames = inherited ? previous!.formerNames : header.formerNames;
    const location = header.location || (inherited ? previous!.location : '');
    previous = { title: header.title, company, formerNames, location };
    if (inherited && company) {
      const dates = `${range.start} to ${range.end ?? 'now'}`;
      carriedOver.set(company, [...(carriedOver.get(company) ?? []), `${header.title || 'a role'} (${dates})`]);
    }

    const role: Role = { title: header.title, startDate: range.start, endDate: range.end, location, highlights };
    const names = [company, ...formerNames];
    const entry = company
      ? experience.find((e) => [e.company, ...e.formerNames].some((a) => names.some((b) => same(a, b))))
      : undefined;
    if (entry) {
      entry.roles.push(role);
      for (const name of formerNames) if (!entry.formerNames.includes(name)) entry.formerNames.push(name);
    } else {
      experience.push({ company, formerNames: [...formerNames], roles: [role] });
    }
  }
  return { experience, carriedOver };
}

/**
 * Places where the parser guessed which company a role belongs to. A real grouped resume looks the
 * same as a company line the parser failed to read, so every guess is shown to the candidate.
 */
function checkCompanies(experience: Experience[], carriedOver: Map<string, string[]>): string[] {
  const warnings = [...carriedOver].map(
    ([company, roles]) => `Check the company for ${roles.join(', ')}. No company line was read there, so it was filed under ${company}.`,
  );
  for (const { company } of experience) {
    if (isTitle(company)) warnings.push(`"${company}" looks like a job title. Check that title and company are not swapped.`);
  }
  return warnings;
}

/** Problems a person should look at. Nothing here is fixed silently. */
export function checkExperience(experience: Experience[], datesFound: number): string[] {
  const warnings: string[] = [];
  const roleCount = experience.reduce((sum, e) => sum + e.roles.length, 0);
  if (roleCount !== datesFound) {
    warnings.push(`Found ${datesFound} date ranges under experience but ${roleCount} roles. Check for a missing or merged role.`);
  }
  for (const { company, roles } of experience) {
    const name = company || 'a company with no name';
    if (roles.filter((r) => !r.endDate).length > 1) warnings.push(`More than one current role at ${name}.`);
    for (const role of roles) {
      if (role.endDate && role.endDate < role.startDate) warnings.push(`${role.title || 'A role'} at ${name} ends before it starts.`);
    }
    const inOrder = [...roles].sort((a, b) => a.startDate.localeCompare(b.startDate));
    // Sharing a boundary month is a normal promotion, so only a later start than end counts.
    if (inOrder.some((r, i) => i > 0 && (inOrder[i - 1].endDate ?? '9999') > r.startDate)) {
      warnings.push(`Roles at ${name} overlap.`);
    }
  }
  return warnings;
}

export function parseExperience(lines: Line[]): { experience: Experience[]; warnings: string[] } {
  const { experience, carriedOver } = groupByCompany(readRoles(lines));
  const datesFound = lines.reduce((sum, l) => sum + findDateRanges(l.text).length, 0);
  const warnings = [...checkCompanies(experience, carriedOver), ...checkExperience(experience, datesFound)];
  return { experience, warnings };
}
