import type { Role } from '../../packages/parser/src/types.ts';
import type { Fixture } from '../fixtures/index.ts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(date: string, style: Fixture['dateStyle']): string {
  const [year, month] = date.split('-');
  if (style === 'YYYY' || !month) return year;
  if (style === 'MM/YYYY') return `${month}/${year}`;
  if (style === "Mon 'YY") return `${MONTHS[Number(month) - 1]} '${year.slice(2)}`;
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

export function dateRange(role: Role, fixture: Fixture): string {
  const end = role.endDate ? formatDate(role.endDate, fixture.dateStyle) : fixture.presentWord;
  return `${formatDate(role.startDate, fixture.dateStyle)} – ${end}`;
}

export function companyLabel(name: string, formerNames: string[]): string {
  return formerNames.length ? `${name} (formerly ${formerNames.join(', ')})` : name;
}
