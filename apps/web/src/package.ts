import { PARSER_NAME, type Answers, type CandidatePackage, type Resume } from '@pnp/parser';
import schema from '@pnp/parser/schema.json';
import Ajv from 'ajv/dist/2020.js';
import JSZip from 'jszip';

const validate = new Ajv({ allowUnionTypes: true, allErrors: true }).compile(schema);

/** Lists the fields that differ, as paths such as "experience[0].roles[1].startDate". */
export function changedPaths(before: unknown, after: unknown, path = ''): string[] {
  const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
  if (!isObject(before) || !isObject(after)) return before === after ? [] : [path];
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  return [...keys].flatMap((key) => {
    const next = Array.isArray(after) ? `${path}[${key}]` : path ? `${path}.${key}` : key;
    return changedPaths(before[key], after[key], next);
  });
}

/** Trims text and drops the blank entries left over from editing lists. */
export function clean<T>(value: T): T {
  if (typeof value === 'string') return value.trim() as T;
  if (Array.isArray(value)) return value.map(clean).filter((v) => v !== '') as T;
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clean(v)])) as T;
}

async function sha256(data: Uint8Array<ArrayBuffer>): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const MEDIA_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

interface Input {
  parsed: Resume;
  edited: Resume;
  answers: Answers;
  file: File;
}

export async function buildPackage({ parsed, edited, answers, file }: Input): Promise<CandidatePackage> {
  const resume = clean(edited);
  const pkg: CandidatePackage = {
    schemaVersion: '0.1',
    ...resume,
    answers: clean(answers),
    provenance: { parser: PARSER_NAME, editedByCandidate: changedPaths(clean(parsed), resume) },
    originalFile: {
      name: file.name,
      mediaType: MEDIA_TYPES[file.name.toLowerCase().split('.').pop()!],
      sha256: await sha256(new Uint8Array(await file.arrayBuffer())),
    },
  };
  if (!validate(pkg)) {
    const problems = validate.errors!.map((e) => `${e.instancePath} ${e.message}`);
    throw new Error(`Please fix these fields first: ${problems.join('; ')}`);
  }
  return pkg;
}

export async function zipPackage(pkg: CandidatePackage, file: File): Promise<Blob> {
  const zip = new JSZip();
  zip.file('candidate.json', JSON.stringify(pkg, null, 2));
  zip.file(file.name, await file.arrayBuffer());
  return zip.generateAsync({ type: 'blob' });
}
