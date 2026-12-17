import type { Station } from '../components/MetroLine';
import type { ChatQA } from '../components/ScriptedChat';

export const TICKER = [
  'Resume Radar',
  '0 bytes uploaded',
  'Required vs nice to have',
  '110+ skills',
  'Bullet rewrites',
  'Open source / MIT',
  'Works with PDF + DOCX',
];

export const STATIONS: Station[] = [
  {
    code: 'R1',
    name: 'Read',
    body: 'Your PDF or DOCX is turned into text right in the browser with pdf.js and mammoth. Wrapped lines are glued back into bullets.',
  },
  {
    code: 'R2',
    name: 'Map',
    body: 'We find your sections (Experience, Projects, Skills…) and pull out every bullet, date range and contact link.',
  },
  {
    code: 'R3',
    name: 'Extract',
    body: 'The job post is split into required and nice-to-have parts. Skills are matched against a dictionary of 110+ skills and their aliases, so "k8s" counts as Kubernetes.',
  },
  {
    code: 'R4',
    name: 'Score',
    body: 'Six signals add up to 100: skills (35), keywords (25), impact (15), structure (10), clarity (10) and experience (5).',
  },
  {
    code: 'R5',
    name: 'Fix',
    body: 'Every gap becomes a concrete fix, ranked by how much it matters, with rewrites for weak bullets you can copy and finish.',
  },
];

export const FAQ: ChatQA[] = [
  {
    q: 'Is my resume uploaded anywhere?',
    a: 'No. Everything runs in your browser tab. There is no server, no account and no tracking. Your text is saved only in your own browser storage so you do not lose it on refresh.',
  },
  {
    q: 'Is this an ATS score?',
    a: 'It is an honest estimate, not a copy of any company’s system. Real applicant tracking systems differ, but they all reward the same things we check: the right skills, the job’s own wording, and clear, measurable bullets.',
  },
  {
    q: 'Does it use AI?',
    a: 'Not today. The engine is plain, readable rules, so it is fast, free, works offline and you can see exactly why you got your score. Contributors are welcome to propose optional AI features.',
  },
  {
    q: 'What score should I aim for?',
    a: 'Above 65 is a good match, above 80 is strong. Do not chase 100: never add skills you do not have. Fix the high-priority items first, then rescan.',
  },
  {
    q: 'Can I contribute?',
    a: 'Please do! Adding skills to src/engine/skills.ts is a great first pull request. Check CONTRIBUTING.md on GitHub for the full guide.',
  },
];
