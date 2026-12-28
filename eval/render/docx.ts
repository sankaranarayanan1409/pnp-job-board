import { Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx';
import type { Experience } from '../../packages/parser/src/types.ts';
import type { Fixture } from '../fixtures/index.ts';
import { companyLabel, dateRange } from './format.ts';

const text = (line: string, bold = false) => new Paragraph({ children: [new TextRun({ text: line, bold })] });
const heading = (title: string) => new Paragraph({ text: title, heading: HeadingLevel.HEADING_1 });
const bullets = (items: string[]) => items.map((item) => new Paragraph({ text: item, bullet: { level: 0 } }));

function layoutTable(left: Paragraph[], right: Paragraph[]): Table {
  const cell = (children: Paragraph[], width: number) =>
    new TableCell({ children, width: { size: width, type: WidthType.PERCENTAGE } });
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({ children: [cell(left, 70), cell(right, 30)] })],
  });
}

function jobBlocks(job: Experience, fixture: Fixture): (Paragraph | Table)[] {
  const name = companyLabel(job.company, job.formerNames);
  return job.roles.flatMap((role) => {
    const header = fixture.useTables
      ? [layoutTable([text(role.title, true), text(name)], [text(dateRange(role, fixture)), text(role.location)])]
      : [text(`${role.title} | ${name} | ${role.location}`, true), text(dateRange(role, fixture))];
    return [...header, ...bullets(role.highlights)];
  });
}

export async function toDocx(fixture: Fixture): Promise<Buffer> {
  const { basics, experience, education, skills, projects } = fixture.resume;
  const children = [
    new Paragraph({ text: basics.name, heading: HeadingLevel.TITLE }),
    text([basics.email, basics.phone, basics.location, ...basics.links].join(' | ')),
    heading(fixture.experienceHeading),
    ...experience.flatMap((job) => jobBlocks(job, fixture)),
    heading('Education'),
    ...education.flatMap((e) => [
      text(e.institution, true),
      text(`${e.degree} in ${e.field}${e.score ? `, CGPA: ${e.score}` : ''}`),
      text(`${e.startDate} – ${e.endDate}`),
    ]),
    ...(projects.length ? [heading('Projects'), ...projects.flatMap((p) => [text(p.name, true), ...bullets(p.highlights)])] : []),
    heading('Skills'),
    text(skills.join(', ')),
  ];
  return Packer.toBuffer(new Document({ sections: [{ children }] }));
}
