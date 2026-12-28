// The first 10 resumes. Everyone and every company here is invented.
import { company, degree, person, project, role, type Fixture } from './types.ts';

const defaults = {
  dateStyle: 'Mon YYYY',
  presentWord: 'Present',
  experienceHeading: 'Experience',
  groupRoles: false,
} as const;

export const setA: Fixture[] = [
  {
    ...defaults, id: 'jake-01', layout: 'jake', cases: [],
    resume: {
      basics: person('Asha Rao', 'Chennai', '00001'),
      experience: [
        company('Northwind Freight', [
          role('Software Engineer', '2023-07', null, 'Chennai',
            'Built a carrier rate API used by the booking team.', 'Cut nightly sync time from three hours to twenty minutes.'),
        ]),
        company('Bluefin Analytics', [
          role('Software Engineer Intern', '2023-01', '2023-06', 'Bengaluru', 'Wrote a dashboard for failed payment retries.'),
        ]),
      ],
      education: [degree('Example Institute of Technology', 'B.Tech', 'Mechanical Engineering', '2019', '2023', '8.1/10')],
      skills: ['Java', 'Spring Boot', 'Kafka', 'PostgreSQL', 'Docker'],
      projects: [project('Rate Checker', 'Compares courier rates for a given pin code.')],
    },
  },
  {
    ...defaults, id: 'jake-02', layout: 'jake', cases: ['several-roles'], groupRoles: true,
    resume: {
      basics: person('Karthik Iyer', 'Bengaluru', '00002'),
      experience: [
        company('Lantern Health Systems', [
          role('Senior Software Engineer', '2024-04', null, 'Bengaluru', 'Led the move from cron jobs to a queue.'),
          role('Software Engineer', '2021-06', '2024-03', 'Bengaluru', 'Built the appointment reminder service.'),
        ]),
      ],
      education: [degree('Sample College of Engineering', 'B.E.', 'Computer Science', '2017', '2021', '8.6/10')],
      skills: ['TypeScript', 'NestJS', 'React', 'Redis'],
      projects: [],
    },
  },
  {
    ...defaults, id: 'jake-03', layout: 'jake', cases: ['odd-headings'], dateStyle: 'MM/YYYY', experienceHeading: 'Where I’ve Worked',
    resume: {
      basics: person('Meera Nair', 'Hyderabad', '00003'),
      experience: [
        company('Copperleaf Retail', [role('Backend Developer', '2022-08', null, 'Hyderabad', 'Owned the inventory service.')]),
        company('Tidewater Labs', [role('Associate Developer', '2020-07', '2022-07', 'Pune', 'Maintained the billing reports.')]),
      ],
      education: [degree('Model Institute of Science', 'B.Sc', 'Information Technology', '2017', '2020')],
      skills: ['Python', 'Django', 'MySQL'],
      projects: [],
    },
  },
  {
    ...defaults, id: 'jake-04', layout: 'jake', cases: ['renamed-company', 'several-roles'], groupRoles: true, presentWord: 'Current',
    resume: {
      basics: person('Vikram Sen', 'Pune', '00004'),
      experience: [
        company('Harborline Cloud', [
          role('Software Engineer II', '2024-01', null, 'Pune', 'Designed the tenant onboarding flow.'),
          role('Software Engineer', '2022-07', '2023-12', 'Pune', 'Added retries to the data import pipeline.'),
        ], ['Quillstack']),
      ],
      education: [degree('Example Institute of Technology', 'B.Tech', 'Electrical Engineering', '2018', '2022', '7.9/10')],
      skills: ['Go', 'gRPC', 'Kubernetes', 'GCP'],
      projects: [project('Log Tail', 'Streams service logs to the terminal.')],
    },
  },
  {
    ...defaults, id: 'two-01', layout: 'two-column', cases: [],
    resume: {
      basics: person('Divya Menon', 'Kochi', '00005'),
      experience: [
        company('Saltmarsh Media', [role('Frontend Engineer', '2022-09', null, 'Kochi', 'Rebuilt the video player in React.')]),
        company('Orchid Byte', [role('Web Developer', '2020-06', '2022-08', 'Chennai', 'Shipped the marketing site builder.')]),
      ],
      education: [degree('Sample College of Engineering', 'B.Tech', 'Computer Science', '2016', '2020', '8.3/10')],
      skills: ['JavaScript', 'React', 'CSS', 'Figma'],
      projects: [project('Color Audit', 'Checks a page for low contrast text.')],
    },
  },
  {
    ...defaults, id: 'two-02', layout: 'two-column', cases: ['several-roles'],
    resume: {
      basics: person('Rahul Das', 'Kolkata', '00006'),
      experience: [
        company('Ironwood Logistics', [
          role('Lead Engineer', '2025-01', null, 'Kolkata', 'Runs a team of four.'),
          role('Senior Engineer', '2022-10', '2024-12', 'Kolkata', 'Split the order monolith into two services.'),
          role('Engineer', '2020-07', '2022-09', 'Kolkata', 'Built warehouse scanning APIs.'),
        ]),
      ],
      education: [degree('Model Institute of Science', 'B.E.', 'Electronics', '2016', '2020', '7.5/10')],
      skills: ['Java', 'Kafka', 'Oracle'],
      projects: [],
    },
  },
  {
    ...defaults, id: 'two-03', layout: 'two-column', cases: ['overlap-internship-gap'],
    resume: {
      basics: person('Sneha Pillai', 'Chennai', '00007'),
      experience: [
        company('Kestrel Robotics', [role('Embedded Engineer', '2023-08', null, 'Chennai', 'Wrote motor controller firmware.')]),
        company('Open Sensor Collective', [role('Part Time Consultant', '2024-02', '2024-09', 'Remote', 'Reviewed sensor driver code.')]),
        company('Bluefin Analytics', [role('Data Intern', '2022-05', '2022-07', 'Bengaluru', 'Cleaned survey data.')]),
      ],
      education: [degree('Example Institute of Technology', 'B.Tech', 'Instrumentation', '2019', '2023', '8.8/10')],
      skills: ['C', 'C++', 'Python', 'RTOS'],
      projects: [],
    },
  },
  {
    ...defaults, id: 'docx-01', layout: 'docx', cases: [],
    resume: {
      basics: person('Arjun Shetty', 'Mangaluru', '00008'),
      experience: [
        company('Pinecrest Fintech', [role('Software Developer', '2021-11', null, 'Mangaluru', 'Built the loan eligibility rules service.')]),
        company('Tidewater Labs', [role('Trainee Engineer', '2021-01', '2021-10', 'Pune', 'Automated the release checklist.')]),
      ],
      education: [degree('Sample College of Engineering', 'B.E.', 'Information Science', '2016', '2020', '7.8/10')],
      skills: ['Java', 'Spring Boot', 'MongoDB'],
      projects: [],
    },
  },
  {
    ...defaults, id: 'docx-02', layout: 'docx', cases: ['several-roles'], useTables: true,
    resume: {
      basics: person('Priya Bose', 'Delhi', '00009'),
      experience: [
        company('Marigold Commerce', [
          role('Product Analyst', '2023-04', null, 'Delhi', 'Set up the weekly retention report.'),
          role('Associate Analyst', '2021-07', '2023-03', 'Delhi', 'Automated catalogue quality checks.'),
        ]),
      ],
      education: [degree('Model Institute of Science', 'B.Sc', 'Statistics', '2018', '2021')],
      skills: ['SQL', 'Python', 'Tableau'],
      projects: [],
    },
  },
  {
    ...defaults, id: 'docx-03', layout: 'docx', cases: [], dateStyle: "Mon 'YY", presentWord: 'Now',
    resume: {
      basics: person('Nikhil Verma', 'Noida', '00010'),
      experience: [
        company('Copperleaf Retail', [role('DevOps Engineer', '2022-03', null, 'Noida', 'Moved builds to reusable pipelines.')]),
        company('Saltmarsh Media', [role('Systems Administrator', '2019-08', '2022-02', 'Noida', 'Ran the Linux fleet.')]),
      ],
      education: [degree('Example Institute of Technology', 'B.Tech', 'Civil Engineering', '2015', '2019', '7.2/10')],
      skills: ['Linux', 'Terraform', 'Ansible', 'AWS'],
      projects: [],
    },
  },
];
