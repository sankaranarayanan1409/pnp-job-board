// Held-out resumes: the correct answers only. The documents are typed by hand, in layouts the
// parser was not written against. Everyone and every company here is invented.
import { company, degree, person, project, role } from '../fixtures/types.ts';
import type { Resume } from '../../packages/parser/src/types.ts';

export const holdout: { id: string; resume: Resume }[] = [
  { id: 'holdout-01', resume: {
    basics: person('Aditi Kulkarni', 'Nagpur', '00101'),
    experience: [company('Fernhill Payments', [
      role('Software Engineer II', '2024-03', null, 'Nagpur', 'Rebuilt the refund pipeline.'),
      role('Software Engineer', '2022-06', '2024-02', 'Nagpur', 'Wrote the settlement reports.'),
    ])],
    education: [degree('Example Institute of Technology', 'B.Tech', 'Computer Science', '2018', '2022', '8.4/10')],
    skills: ['Java', 'Kafka', 'PostgreSQL'], projects: [project('Ledger Lint', 'Finds entries that do not balance.')],
  } },
  { id: 'holdout-02', resume: {
    basics: person('Bharat Reddy', 'Vizag', '00102'),
    experience: [
      company('Cobalt Freight', [role('Member of Technical Staff', '2023-01', null, 'Vizag', 'Owns the route planner.')], ['Redpine']),
      company('Juniper Desk', [role('Support Engineer', '2021-07', '2022-12', 'Remote', 'Cut the ticket backlog.')]),
    ],
    education: [degree('Sample College of Engineering', 'B.E.', 'Electronics', '2017', '2021', '7.7/10')],
    skills: ['Go', 'Redis', 'Linux'], projects: [],
  } },
  { id: 'holdout-03', resume: {
    basics: person('Charu Mathew', 'Trichy', '00103'),
    experience: [company('Sunbird Learning', [role('Frontend Developer', '2022-08', null, 'Trichy', 'Built the quiz player.')])],
    education: [degree('Model Institute of Science', 'MCA', 'Computer Applications', '2020', '2022')],
    skills: ['TypeScript', 'React'], projects: [project('Flash Cards', 'Spaced repetition in the browser.')],
  } },
  { id: 'holdout-04', resume: {
    basics: person('Deepak Joshi', 'Surat', '00104'),
    experience: [
      company('Granite Works', [role('Data Engineer', '2023-05', null, 'Surat', 'Moved batch jobs to streaming.')]),
      company('Willow Analytics', [role('Data Analyst Intern', '2023-01', '2023-04', 'Surat', 'Cleaned sales data.')]),
    ],
    education: [degree('Example Institute of Technology', 'B.Tech', 'Mathematics', '2019', '2023', '8.0/10')],
    skills: ['Python', 'SQL', 'Spark'], projects: [],
  } },
  { id: 'holdout-05', resume: {
    basics: person('Esha Banerjee', 'Bhopal', '00105'),
    experience: [company('Amber Health', [
      role('Product Manager', '2025-04', null, 'Bhopal', 'Runs the booking product.'),
      role('Associate Product Manager', '2023-07', '2025-03', 'Bhopal', 'Shipped reminders.'),
      role('Business Analyst', '2022-01', '2023-06', 'Bhopal', 'Mapped the intake flow.'),
    ])],
    education: [degree('Sample College of Engineering', 'B.E.', 'Information Science', '2017', '2021', '8.9/10')],
    skills: ['SQL', 'Figma'], projects: [],
  } },
];
