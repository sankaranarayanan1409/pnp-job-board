// Mirrors schema/candidate-package.schema.json. Change both together.
// Dates are "YYYY-MM", or "YYYY" when the resume gives no month.

export interface Basics {
  name: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
}

export interface Role {
  title: string;
  startDate: string;
  /** null means the candidate is still in this role. */
  endDate: string | null;
  location: string;
  highlights: string[];
}

export interface Experience {
  company: string;
  formerNames: string[];
  roles: Role[];
}

export interface Education {
  institution: string;
  degree: string;
  field: string;
  startDate: string | null;
  endDate: string | null;
  score: string;
}

export interface Project {
  name: string;
  url: string | null;
  highlights: string[];
}

export interface Answers {
  workAuthorization: { country: string; authorized: boolean; needsSponsorship: boolean }[];
  noticePeriodDays: number | null;
  preferredLocations: string[];
  answeredAt: string | null;
}

/** The part of the package that comes out of the resume itself. */
export interface Resume {
  basics: Basics;
  experience: Experience[];
  education: Education[];
  skills: string[];
  projects: Project[];
}

export interface CandidatePackage extends Resume {
  schemaVersion: '0.1';
  answers: Answers;
  provenance: { parser: string; editedByCandidate: string[] };
  originalFile: { name: string; mediaType: string; sha256: string };
}
