/**
 * Single source of truth for everything James's portfolio states — used by both
 * the website and the Jamelet chatbot so Jamelet can never contradict the site.
 *
 * 🔒 RULES (from Phase 1 of the Jamelet plan):
 * - Only facts listed here may be stated as fact.
 * - No employment history, no salary, no completion dates, no availability
 *   dates, no qualifications beyond what is written below.
 * - If it isn't here, the chatbot says it doesn't have that detail yet.
 *
 * Keep this file in sync with the visible components:
 *   About.tsx, Skills.tsx, Learning.tsx, Projects.tsx, ProjectDetailModal.tsx,
 *   Contact.tsx
 */

/* ------------------------------------------------------------------ */
/* Identity                                                            */
/* ------------------------------------------------------------------ */

export const identity = {
  name: 'James Carl Enquig',
  monogram: 'JC',
  firstName: 'James',
  intro:
    "I'm James Carl, a fourth-year Information Technology student aspiring to become a Junior Web Developer. I enjoy learning how technology works and turning ideas into practical, user-friendly applications. I approach development as a continuous learning process, where every challenge is an opportunity to improve my problem-solving skills and deepen my understanding of software development. I'm looking forward to gaining real-world experience, working with others, and growing into a developer who builds useful solutions.",
  currentFocus: 'AI Assisted Development',
} as const;

/* ------------------------------------------------------------------ */
/* Education & location                                                */
/* ------------------------------------------------------------------ */

export const profile = {
  location: 'Bohol',
  education: '4th Year IT Student',
  openTo: 'Internships & junior roles',
  /** Exact badge wording used on the site. */
  statusBadge: 'Open to opportunities',
  /** Contact-section tagline. */
  tagline: "I'm always open to learning, collaborating and connecting.",
} as const;

export const openToCategories = [
  'Internships',
  'Junior Developer Roles',
  'Collaboration & Team Projects',
  'Part-time Opportunities',
  'Freelance Projects',
  'Web Development Projects',
] as const;

/* ------------------------------------------------------------------ */
/* Personal facts — Jamelet "verbatim" overrides                       */
/* User-approved answers. The AI must use these word-for-word (it may  */
/* translate EN ⇄ Taglish but never alter facts); the local responder  */
/* matches them by regex before topic matching.                        */
/* ------------------------------------------------------------------ */

export interface PortfolioOverride {
  id: string;
  /** Canonical question (what a visitor would ask). */
  question: string;
  /** Regex-source phrases (lowercased input, EN + light Taglish). */
  patterns: string[];
  /** Verbatim answer. */
  answer: string;
}

export const overrides: PortfolioOverride[] = [
  {
    id: 'full-name',
    question: "What is James's full name?",
    patterns: ['full name', 'complete name', 'buong pangalan', 'ano ang pangalan', 'pangalan ni james'],
    answer: 'James Carl Enquig.',
  },
  {
    id: 'age',
    question: 'How old is James?',
    patterns: ['how old', 'his age', 'age of james', '\\bage\\b', 'ilang taon', 'edad', 'taon na si james'],
    answer: 'James is 22 years old.',
  },
  {
    id: 'location',
    question: 'Where does James live?',
    patterns: [
      'where does james live',
      'where is james from',
      'where.*live',
      'where.*from',
      'taga saan',
      'taga-saan',
      'saang lugar',
      'saang bayan',
      'tirahan',
      'location',
    ],
    answer: 'James lives in Ubay, Bohol, Philippines.',
  },
  {
    id: 'school',
    question: 'Where does James study?',
    patterns: [
      'where does james study',
      'where.*study',
      'studying',
      'trinidad municipal',
      '\\btmc\\b',
      'anong school',
      'anong college',
      'saang school',
      'saang paaralan',
      'nag-aaral',
      'pag-aaral',
    ],
    answer: 'James is studying at Trinidad Municipal College — a 4th-year IT student.',
  },
  {
    id: 'relationship',
    question: 'Is James in a relationship?',
    patterns: [
      'girlfriend',
      'boyfriend',
      'relationship',
      'is james single',
      'dating',
      'jowa',
      'kasintahan',
      'sunduan',
      'honeylet',
    ],
    answer: 'James is in a relationship with Honeylet.',
  },
  {
    id: 'hobby-ml',
    question: "What are James's hobbies?",
    patterns: [
      'hobby',
      'hobbies',
      'libangan',
      'mobile legends',
      'games',
      'gaming',
      'naglalaro',
      'anong laro',
      'pastime',
    ],
    answer: 'James loves playing Mobile Legends in his free time.',
  },
];

/* ------------------------------------------------------------------ */
/* Curated knowledge facts (Tier 1 RAG-lite)                           */
/* Broader than overrides: injected into the prompt for the AI and      */
/* keyword-matched by the local responder when no standard topic        */
/* applies. Only facts listed here may be stated.                       */
/* ------------------------------------------------------------------ */

export interface PortfolioFact {
  id: string;
  /** Canonical question (what a visitor would ask). */
  question: string;
  /** Regex-source phrases (lowercased input, EN + light Taglish). */
  keywords: string[];
  /** The fact — English by default; the AI translates when enabled. */
  answer: string;
}

export const facts: PortfolioFact[] = [
  {
    id: 'current-focus',
    question: 'What is James currently focused on?',
    keywords: [
      'currently focused',
      'current focus',
      'focusing on',
      'focused on',
      'ano ang focus',
      'kasalukuyang pinagtutuunan',
    ],
    answer: 'James is currently focused on AI Assisted Development.',
  },
  {
    id: 'student-status',
    question: 'Is James a student?',
    keywords: ['is james a student', 'student ba', 'estudyante ba'],
    answer: 'Yes — James is a 4th-year IT student at Trinidad Municipal College.',
  },
  {
    id: 'stack-overview',
    question: 'What languages does James use?',
    keywords: ['programming language', 'anong language', 'anong languages', 'wika ng code'],
    answer:
      'James works with JavaScript, TypeScript, React, PHP, Laravel, MySQL, PostgreSQL, and more — his Skills section has the full list.',
  },
];

/* ------------------------------------------------------------------ */
/* Skills (mirrors Skills.tsx)                                         */
/* ------------------------------------------------------------------ */

export const skillCategories = [
  { title: 'Frontend', skills: ['React.js', 'JavaScript', 'TypeScript'] },
  { title: 'Mobile', skills: ['React Native', 'Expo'] },
  { title: 'Backend', skills: ['PHP', 'Laravel', 'Express.js'] },
  { title: 'Database', skills: ['MySQL', 'PostgreSQL'] },
  { title: 'Server / Environment', skills: ['Apache', 'Docker'] },
  { title: 'Version Control', skills: ['Git', 'GitHub'] },
  { title: 'Design', skills: ['Figma'] },
  { title: 'AI / ML', skills: ['AI / ML', 'PyTorch'] },
] as const;

/** Total skills across every category — the site's stats and Jamelet both use this. */
export const technologyCount = skillCategories.reduce((n, c) => n + c.skills.length, 0);

/* ------------------------------------------------------------------ */
/* Learning journey (mirrors Learning.tsx — honest, self-rated)        */
/* ------------------------------------------------------------------ */

export const learningJourney = [
  { name: 'Web Development', note: 'React, TypeScript, Tailwind, deployment' },
  { name: 'UI/UX Design', note: 'Design systems, layouts, user flows' },
  { name: 'Backend Development', note: 'Laravel, PHP, Blade, Docker' },
  { name: 'AI / ML', note: "Exploring what's possible" },
] as const;

/* ------------------------------------------------------------------ */
/* Projects (mirrors Projects.tsx)                                     */
/* ------------------------------------------------------------------ */

/** A link shown in the project detail view. */
export interface ProjectLink {
  label: string;
  href: string;
  /** Drives the icon and the styling of the button. */
  kind: 'github' | 'download' | 'demo';
}

/**
 * Long-form detail behind each project card's "View Case Study".
 *
 * Text only — no asset imports, because `api/system-prompt.ts` imports this
 * file into the Vercel function where Vite asset resolution doesn't apply.
 * Screenshot paths live in `Projects.tsx` and are keyed by project id.
 */
export interface ProjectDetails {
  /** What the project is, in a short paragraph. */
  overview: string;
  /** The problem or purpose that motivated it. */
  problem: string;
  /** Main capabilities, one per bullet. */
  features: readonly string[];
  /** Technologies grouped by role in the stack. */
  stack: readonly { label: string; items: readonly string[] }[];
  /** James's title and contribution, when stated. */
  role?: { title: string; note: string };
  /** Extra links beyond the repo. */
  links?: readonly ProjectLink[];
}

/** Direct download for the current InternTrack Android APK. */
const INTERNTRACK_APK_URL =
  'https://www.mediafire.com/file/l3ml8tyaajyaxkj/Intern_Track.apk/file';
/** Public landing page with install steps and the APK download. */
const INTERNTRACK_SITE_URL = 'https://interntrack-james.vercel.app/';

export const projects = [
  {
    id: 'capstone',
    name: 'TMC Entrance Examination: Answer Sheet Recognition and Scoring System',
    summary:
      'Scans answer sheets with an Android camera or upload, recognizes answers via AI/OMR, scores against the official key (Passed/Failed), and manages results in a web platform.',
    tech: ['Python', 'PyTorch', 'OpenCV', 'React', 'Tailwind', 'Laravel', 'MySQL'],
    repo: 'https://github.com/Jamesss09/Capstone',
    status: 'Ongoing',
    details: {
      overview:
        "Code Nexus is a three-part system for the Trinidad Municipal College Admissions Office: an Android scanner app that photographs a 100-item answer sheet, an AI/OMR service that reads the shaded bubbles, and a Laravel web platform where administrators manage answer keys, results, folders, users and audit logs.",
      problem:
        'Entrance-exam checking at TMC is manual — staff inspect marks one by one, compare each against the key and compute scores by hand. It takes days to release results, checking is tiring and prone to human error over a long sitting, and it scales badly when candidate volume rises.',
      features: [
        'Capture a single-page shaded answer sheet with the phone camera, or upload an image instead',
        'Detect shaded bubbles with OpenCV contour analysis and a PyTorch model fallback',
        'Validate every item — exactly one bubble; multi-shade, erasures and out-of-range options are flagged invalid rather than guessed',
        'Score automatically against the official key and decide Passed/Failed from a passing score',
        'Separate roles — Administrators manage keys, users and settings; Staff can only scan and view results',
        'Persist 11 relational tables covering answer keys, folders, applicants, sheets, results and an OMR job queue',
        'Export result tables to CSV or PDF, with audit logging on administrative actions',
        'Run the whole stack on Docker Compose: MySQL, Laravel, Nginx and the Python OMR service',
      ],
      stack: [
        { label: 'Frontend Web', items: ['React.js', 'Tailwind CSS'] },
        { label: 'Mobile', items: ['React Native (Android)'] },
        { label: 'Backend', items: ['Laravel (PHP)', 'MySQL', 'REST APIs'] },
        { label: 'AI / OMR', items: ['Python', 'PyTorch', 'OpenCV'] },
        { label: 'Server', items: ['Apache 2.4.37 or Nginx', 'Docker'] },
        { label: 'Tools', items: ['Git', 'GitHub'] },
      ],
      role: {
        title: 'Lead Developer',
        note: 'Set the architecture, drove the AI-assisted implementation plan, and scaffolded the full stack — the Laravel + MySQL backend, the React web admin, the React Native Android scanner and the Python OMR service.',
      },
    },
  },
  {
    id: 'interntrack',
    name: 'InternTrack: OJT Hours Tracker',
    summary:
      'A cross-platform OJT tracker with offline-first logging, cloud sync and printable PDF records. Interns log time in and out, follow progress toward the required hours, and export the official TMC form.',
    tech: ['React Native', 'Expo', 'TypeScript', 'Expo Router', 'Supabase', 'SQLite', 'Zod'],
    repo: 'https://github.com/Jamesss09/Intern_Track',
    status: 'Complete',
    details: {
      overview:
        'InternTrack is a cross-platform mobile app for tracking OJT hours. Interns sign in, set up their internship and log time in and out for each session. A dashboard tracks progress toward the required hours, an activity calendar and filterable records list keep every day visible, and the app prints the official TMC OJT form as a PDF. Records are cached in SQLite so logging keeps working without a connection, then sync to Supabase when the device is back online.',
      problem:
        'OJT hours are often tracked in paper notebooks or scattered spreadsheets. Students lose track of what they have completed, totals are easy to miscalculate, and rebuilding the official record sheet at the end becomes manual busywork.',
      features: [
        'Sign in with a Supabase account, with session restore, password recovery and lockout after repeated failures',
        'Set up an internship — company, role, start date and required hours',
        'Log time in and out for every OJT session, with duplicate-day and time validation',
        'Track progress with a dashboard, activity calendar and filterable records',
        'Work offline from a local SQLite cache, then sync changes when the connection returns',
        'Resolve conflicting edits explicitly instead of silently overwriting a day',
        'Receive a daily reminder at a chosen time',
        'Export the record sheet as a PDF laid out in the official TMC form',
        'Keep per-user data private with Supabase access rules, plus in-app account deletion',
        'Switch between light and dark themes, with accessibility-friendly controls',
      ],
      stack: [
        { label: 'Framework', items: ['Expo (SDK 58)', 'React Native'] },
        { label: 'Language', items: ['TypeScript'] },
        { label: 'Navigation', items: ['Expo Router (file-based)'] },
        { label: 'Data', items: ['Supabase (Postgres + Auth)', 'SQLite (expo-sqlite)'] },
        { label: 'Security', items: ['expo-secure-store'] },
        { label: 'Forms', items: ['React Hook Form', 'Zod'] },
        { label: 'Media & PDF', items: ['expo-image-picker', 'expo-image-manipulator', 'expo-print'] },
        { label: 'Sync & Notifications', items: ['expo-background-task', 'expo-notifications'] },
        { label: 'Testing & Build', items: ['Jest (jest-expo)', 'EAS Build'] },
      ],
      role: {
        title: 'Developer',
        note: 'Built the app end to end — the Expo Router screens, Supabase authentication and offline-first sync, the SQLite cache and migrations, the TMC PDF form, background reminders and the Jest test suite.',
      },
      links: [
        {
          label: 'Download APK',
          href: INTERNTRACK_APK_URL,
          kind: 'download',
        },
        {
          label: 'Visit Website',
          href: INTERNTRACK_SITE_URL,
          kind: 'demo',
        },
      ],
    },
  },
] as const;

export const projectsFooter =
  'More projects are in the works — this list will grow as I finish my current work.';

/* ------------------------------------------------------------------ */
/* Stats (About section)                                               */
/* ------------------------------------------------------------------ */

/**
 * Counts are derived from the data above rather than typed by hand, so the
 * About stats can never drift from the skills list or the project list.
 */
export const stats = [
  { value: String(technologyCount), label: 'Technologies in my stack' },
  { value: String(projects.length), label: 'Projects built' },
  { value: '4 yrs', label: 'Into IT & counting' },
] as const;

/* ------------------------------------------------------------------ */
/* Links & contact                                                     */
/* ------------------------------------------------------------------ */

export const links = {
  github: 'https://github.com/Jamesss09',
  githubHandle: 'Jamesss09',
  linkedin: 'https://www.linkedin.com/in/james-carl-enquig-a6932843b',
  linkedinHandle: 'james-carl-enquig',
  capstoneRepo: 'https://github.com/Jamesss09/Capstone',
  internTrackRepo: 'https://github.com/Jamesss09/Intern_Track',
  email: 'jamescarlenquig26@gmail.com',
} as const;

/* ------------------------------------------------------------------ */
/* Navigation sections (for whitelisted "go to" actions)               */
/* ------------------------------------------------------------------ */

export const sections = [
  { action: 'view-about', label: 'About', href: '#about' },
  { action: 'view-skills', label: 'Skills', href: '#skills' },
  { action: 'view-projects', label: 'Projects', href: '#projects' },
  { action: 'view-learning', label: 'My Journey', href: '#learning' },
  { action: 'contact-james', label: 'Contact', href: '#contact' },
] as const;

export const suggestedActions = ['view-projects', 'view-skills', 'contact-james', 'open-github'] as const;

/* ------------------------------------------------------------------ */
/* Suggested first questions (shown as chat chips)                     */
/* ------------------------------------------------------------------ */

export const suggestedQuestions = [
  'Who is James?',
  'What are James\u2019s skills?',
  'Tell me about the capstone project.',
  'What is InternTrack?',
  'Is James available for opportunities?',
  'How can I contact James?',
] as const;

/* ------------------------------------------------------------------ */
/* Conversation boundaries (Jamelet must never cross these)            */
/* ------------------------------------------------------------------ */

export const boundaries = {
  neverInfer: [
    'Employment history',
    'Project completion dates or deadlines',
    'Salary or rates',
    'Specific availability dates',
    'Qualifications not listed above',
  ],
  note: 'Jamelet states facts only from this file. Anything else → "I\'m sorry, I don\'t have any information about that yet — ask me anything about James and this portfolio."',
} as const;

/* ------------------------------------------------------------------ */
/* Typical answers used by the system prompt as grounding              */
/* ------------------------------------------------------------------ */

export const availabilityAnswer =
  "James is open to internships, junior developer roles, collaboration and team projects, part-time opportunities, freelance projects, and web development projects. I can take you to his contact form if you'd like to reach out. As for exact availability dates, I don't have that detail.";