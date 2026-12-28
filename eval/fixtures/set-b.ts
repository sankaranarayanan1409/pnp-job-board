// The other 20 resumes. Everyone and every company here is invented.
// Some use things real resumes do that the rules were not written around (an "SDE II" title, a
// city or heading that is not in the word lists), so the report shows where the parser breaks.
import { company, degree, person, project, role, type Fixture } from './types.ts';

const base = { dateStyle: 'Mon YYYY', presentWord: 'Present', experienceHeading: 'Experience', groupRoles: false } as const;

const btech = (field = 'Computer Science') => degree('Example Institute of Technology', 'B.Tech', field, '2017', '2021', '8.2/10');

/** A resume with the usual education and a short skill list. */
function resume(name: string, city: string, phone: string, experience: Fixture['resume']['experience'], skills = ['Java', 'SQL', 'Docker']) {
  return { basics: person(name, city, phone), experience, education: [btech()], skills, projects: [] };
}

export const setB: Fixture[] = [
  { ...base, id: 'jake-05', layout: 'jake', cases: [], resume: {
    ...resume('Farah Khan', 'Mumbai', '00011', [
      company('Marigold Commerce', [role('Software Engineer', '2021-08', null, 'Mumbai', 'Built the returns workflow.', 'Halved checkout errors.')]),
    ]),
    projects: [project('Queue Watch', 'Alerts when a queue stops draining.')],
  } },
  { ...base, id: 'jake-06', layout: 'jake', cases: [], dateStyle: 'YYYY', resume: resume('Gautham Raj', 'Chennai', '00012', [
    company('Pinecrest Fintech', [role('Backend Engineer', '2023', null, 'Chennai', 'Added idempotency to payment webhooks.')]),
    company('Orchid Byte', [role('Developer', '2021', '2022', 'Chennai', 'Fixed reporting bugs.')]),
  ]) },
  { ...base, id: 'jake-07', layout: 'jake', cases: ['several-roles'], groupRoles: true, resume: resume('Hema Latha', 'Coimbatore', '00013', [
    company('Kestrel Robotics', [
      role('Lead Developer', '2025-02', null, 'Coimbatore', 'Leads the fleet dashboard.'),
      role('Senior Developer', '2023-01', '2025-01', 'Coimbatore', 'Rewrote the telemetry ingest.'),
      role('Developer', '2021-07', '2022-12', 'Coimbatore', 'Built the device registry.'),
    ]),
  ]) },
  { ...base, id: 'jake-08', layout: 'jake', cases: ['several-roles'], resume: resume('Imran Ali', 'Hyderabad', '00014', [
    company('Northwind Freight', [
      role('Senior Analyst', '2023-10', null, 'Hyderabad', 'Owns the demand forecast.'),
      role('Analyst', '2021-07', '2023-09', 'Hyderabad', 'Automated shipment reports.'),
    ]),
  ]) },
  { ...base, id: 'jake-09', layout: 'jake', cases: [], resume: resume('Janani Mohan', 'Bengaluru', '00015', [
    company('Lantern Health Systems', [role('SDE II', '2023-05', null, 'Bengaluru', 'Cut report load time by half.')]),
    company('Copperleaf Retail', [role('SDE I', '2021-07', '2023-04', 'Bengaluru', 'Built the coupon service.')]),
  ]) },
  { ...base, id: 'jake-10', layout: 'jake', cases: ['odd-headings'], experienceHeading: 'Career So Far', resume: resume('Kiran Rao', 'Pune', '00016', [
    company('Saltmarsh Media', [role('Software Engineer', '2022-01', null, 'Pune', 'Moved image resizing to a worker.')]),
  ]) },
  { ...base, id: 'jake-11', layout: 'jake', cases: ['renamed-company'], resume: resume('Lakshmi Devi', 'Madurai', '00017', [
    company('Bluefin Analytics', [role('Data Engineer', '2022-03', null, 'Madurai', 'Built the nightly load.')], ['Datapond']),
  ]) },
  { ...base, id: 'jake-12', layout: 'jake', cases: ['overlap-internship-gap'], resume: resume('Manoj Kumar', 'Delhi', '00018', [
    company('Harborline Cloud', [role('Platform Engineer', '2024-01', null, 'Delhi', 'Runs the deploy tooling.')]),
    company('Tidewater Labs', [role('Software Engineer Intern', '2021-05', '2021-07', 'Delhi', 'Wrote API tests.')]),
  ]) },
  { ...base, id: 'two-04', layout: 'two-column', cases: [], dateStyle: 'MM/YYYY', resume: resume('Nisha George', 'Kochi', '00019', [
    company('Ironwood Logistics', [role('Full Stack Developer', '2022-04', null, 'Kochi', 'Built the driver portal.')]),
    company('Pinecrest Fintech', [role('Developer', '2020-02', '2022-03', 'Kochi', 'Maintained the KYC screens.')]),
  ]) },
  { ...base, id: 'two-05', layout: 'two-column', cases: ['several-roles'], resume: resume('Omar Sheikh', 'Mumbai', '00020', [
    company('Quillfeather Studios', [
      role('Design Lead', '2024-06', null, 'Mumbai', 'Set up the design system.'),
      role('Product Designer', '2021-09', '2024-05', 'Mumbai', 'Redesigned onboarding.'),
    ]),
  ], ['Figma', 'CSS', 'HTML']) },
  { ...base, id: 'two-06', layout: 'two-column', cases: ['renamed-company'], resume: resume('Pooja Hegde', 'Mangaluru', '00021', [
    company('Orchid Byte', [role('QA Engineer', '2022-02', null, 'Mangaluru', 'Automated the smoke tests.')], ['Petalsoft']),
  ]) },
  { ...base, id: 'two-07', layout: 'two-column', cases: ['odd-headings'], experienceHeading: 'Work History', resume: resume('Ritu Jain', 'Jaipur', '00022', [
    company('Model Systems Group', [role('Systems Analyst', '2021-01', null, 'Jaipur', 'Documented the billing flows.')]),
  ]) },
  { ...base, id: 'two-08', layout: 'two-column', cases: ['overlap-internship-gap'], resume: resume('Sanjay Pillai', 'Chennai', '00023', [
    company('Kestrel Robotics', [role('Robotics Engineer', '2024-03', null, 'Chennai', 'Tuned the path planner.')]),
    company('Sample Research Lab', [role('Research Associate', '2021-07', '2022-05', 'Chennai', 'Ran sensor trials.')]),
  ]) },
  { ...base, id: 'two-09', layout: 'two-column', cases: [], resume: resume('Tara Singh', 'Gurugram', '00024', [
    company('Architect Design Studio', [role('Software Engineer', '2022-07', null, 'Gurugram', 'Built the estimate generator.')]),
  ]) },
  { ...base, id: 'docx-04', layout: 'docx', cases: ['several-roles'], resume: resume('Uma Shankar', 'Chennai', '00025', [
    company('Northwind Freight', [
      role('Engineering Manager', '2025-01', null, 'Chennai', 'Hired four engineers.'),
      role('Software Engineer', '2020-06', '2024-12', 'Chennai', 'Built the tracking API.'),
    ]),
  ]) },
  { ...base, id: 'docx-05', layout: 'docx', cases: ['renamed-company'], useTables: true, resume: resume('Varun Nambiar', 'Kochi', '00026', [
    company('Harborline Cloud', [role('Site Reliability Engineer', '2022-09', null, 'Kochi', 'Wrote the on-call runbooks.')], ['Quillstack']),
  ]) },
  { ...base, id: 'docx-06', layout: 'docx', cases: ['odd-headings'], experienceHeading: 'Work History', resume: resume('Wafiya Begum', 'Hyderabad', '00027', [
    company('Lantern Health Systems', [role('Business Analyst', '2021-03', null, 'Hyderabad', 'Mapped the claims process.')]),
  ]) },
  { ...base, id: 'docx-07', layout: 'docx', cases: ['overlap-internship-gap'], resume: resume('Xavier Dsouza', 'Mumbai', '00028', [
    company('Marigold Commerce', [role('Software Developer', '2023-06', null, 'Mumbai', 'Built the seller dashboard.')]),
    company('Sample Research Lab', [role('Research Intern', '2021-05', '2021-08', 'Remote', 'Labelled training data.')]),
  ]) },
  { ...base, id: 'docx-08', layout: 'docx', cases: [], dateStyle: 'YYYY', resume: resume('Yamini Krishnan', 'Mysuru', '00029', [
    company('Tidewater Labs', [role('Developer', '2022', null, 'Mysuru', 'Added search to the help centre.')]),
  ]) },
  { ...base, id: 'docx-09', layout: 'docx', cases: ['several-roles'], useTables: true, resume: resume('Zubin Mistry', 'Ahmedabad', '00030', [
    company('Saltmarsh Media', [
      role('Senior Data Analyst', '2024-02', null, 'Ahmedabad', 'Built the ad revenue model.'),
      role('Data Analyst', '2021-08', '2024-01', 'Ahmedabad', 'Cleaned campaign data.'),
    ]),
  ]) },
];
