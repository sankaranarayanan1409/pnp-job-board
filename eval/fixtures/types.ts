import type { Education, Experience, Project, Resume, Role } from '../../packages/parser/src/types.ts';

export interface Fixture {
  id: string;
  layout: 'jake' | 'two-column' | 'docx';
  /** The traits this resume tests, for the per-case numbers in the report. */
  cases: string[];
  dateStyle: 'Mon YYYY' | 'MM/YYYY' | 'YYYY' | "Mon 'YY";
  presentWord: 'Present' | 'Current' | 'Now';
  experienceHeading: string;
  /** Write a company once above all its roles, instead of repeating it on each. */
  groupRoles: boolean;
  /** DOCX only: put each role header in a two-cell layout table. */
  useTables?: boolean;
  /** The correct answer. */
  resume: Resume;
}

export function role(title: string, startDate: string, endDate: string | null, location: string, ...highlights: string[]): Role {
  return { title, startDate, endDate, location, highlights };
}

export function company(name: string, roles: Role[], formerNames: string[] = []): Experience {
  return { company: name, formerNames, roles };
}

export function degree(institution: string, degreeName: string, field: string, startDate: string, endDate: string, score = ''): Education {
  return { institution, degree: degreeName, field, startDate, endDate, score };
}

export function project(name: string, ...highlights: string[]): Project {
  return { name, url: null, highlights };
}

/** Builds a fake person: example.com email, obviously fake phone number. */
export function person(name: string, city: string, phoneSuffix: string) {
  const handle = name.toLowerCase().replaceAll(' ', '.');
  return {
    name,
    email: `${handle}@example.com`,
    phone: `+91 90000 ${phoneSuffix}`,
    location: `${city}, IN`,
    links: [`https://github.com/example-${handle.replace('.', '-')}`],
  };
}
